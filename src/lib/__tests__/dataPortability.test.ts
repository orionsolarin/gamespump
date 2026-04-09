import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  exportData,
  validatePayload,
  importData,
  clearAllData,
  ExportPayload,
} from '../dataPortability';

// Mock localStorage
const store: Record<string, string> = {};
const localStorageMock = {
  getItem: vi.fn((key: string) => store[key] ?? null),
  setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
  removeItem: vi.fn((key: string) => { delete store[key]; }),
  clear: vi.fn(() => { for (const k of Object.keys(store)) delete store[k]; }),
  get length() { return Object.keys(store).length; },
  key: vi.fn((i: number) => Object.keys(store)[i] ?? null),
};

Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock, writable: true });

function seedData() {
  store['gamespump_session'] = JSON.stringify({ playerId: 'p1', name: 'Alice', avatar: 'bunny', color: '#a855f7' });
  store['gamespump_history'] = JSON.stringify([
    { gameType: 'trivia-clash', roomCode: '1234', score: 80, date: '2026-04-08T10:00:00Z' },
    { gameType: 'speed-math', roomCode: '5678', score: 120, date: '2026-04-07T15:00:00Z' },
  ]);
  store['gamespump_total_games'] = '5';
  store['gamespump_max_streak'] = '7';
  store['gamespump_achievements'] = JSON.stringify([
    { id: 'first-game', unlockedAt: '2026-04-01T12:00:00Z' },
  ]);
  store['gamespump_shared'] = 'true';
}

function clearStore() {
  for (const k of Object.keys(store)) delete store[k];
}

describe('dataPortability', () => {
  beforeEach(() => {
    clearStore();
    vi.clearAllMocks();
  });

  describe('exportData', () => {
    it('returns empty defaults when localStorage is empty', () => {
      const data = exportData();
      expect(data.version).toBe(1);
      expect(data.session).toBeNull();
      expect(data.history).toEqual([]);
      expect(data.totalGames).toBe(0);
      expect(data.maxStreak).toBe(0);
      expect(data.achievements).toEqual([]);
      expect(data.shared).toBe(false);
      expect(data.exportedAt).toBeTruthy();
    });

    it('exports all stored data correctly', () => {
      seedData();
      const data = exportData();
      expect(data.version).toBe(1);
      expect(data.session).toEqual({ playerId: 'p1', name: 'Alice', avatar: 'bunny', color: '#a855f7' });
      expect(data.history).toHaveLength(2);
      expect(data.totalGames).toBe(5);
      expect(data.maxStreak).toBe(7);
      expect(data.achievements).toHaveLength(1);
      expect(data.shared).toBe(true);
    });

    it('handles corrupted JSON gracefully', () => {
      store['gamespump_history'] = 'not json';
      store['gamespump_total_games'] = 'abc';
      const data = exportData();
      expect(data.history).toEqual([]);
      expect(data.totalGames).toBe(0);
    });
  });

  describe('validatePayload', () => {
    it('accepts valid payload', () => {
      seedData();
      const data = exportData();
      expect(validatePayload(data)).toBe(true);
    });

    it('rejects null', () => {
      expect(validatePayload(null)).toBe(false);
    });

    it('rejects non-objects', () => {
      expect(validatePayload('string')).toBe(false);
      expect(validatePayload(42)).toBe(false);
    });

    it('rejects wrong version', () => {
      expect(validatePayload({ version: 2, exportedAt: '', history: [], totalGames: 0, maxStreak: 0, achievements: [] })).toBe(false);
    });

    it('rejects missing fields', () => {
      expect(validatePayload({ version: 1 })).toBe(false);
      expect(validatePayload({ version: 1, exportedAt: '', history: 'not array', totalGames: 0, maxStreak: 0, achievements: [] })).toBe(false);
    });

    it('rejects non-numeric totalGames', () => {
      expect(validatePayload({ version: 1, exportedAt: '', history: [], totalGames: 'five', maxStreak: 0, achievements: [] })).toBe(false);
    });
  });

  describe('importData — merge', () => {
    it('merges history keeping highest score per game', () => {
      seedData(); // trivia: 80, speed-math: 120
      const payload: ExportPayload = {
        version: 1,
        exportedAt: new Date().toISOString(),
        session: null,
        history: [
          { gameType: 'trivia-clash', roomCode: '1234', score: 200, date: '2026-04-09T01:00:00Z' },
          { gameType: 'word-blitz', roomCode: '9999', score: 50, date: '2026-04-08T12:00:00Z' },
        ],
        totalGames: 10,
        maxStreak: 3,
        achievements: [
          { id: 'first-game', unlockedAt: '2026-03-01T00:00:00Z' },
          { id: 'ten-games', unlockedAt: '2026-04-09T00:00:00Z' },
        ],
        shared: false,
      };

      importData(payload, 'merge');

      const history = JSON.parse(store['gamespump_history']);
      expect(history).toHaveLength(3);
      // trivia should have score 200 (imported > existing 80)
      const trivia = history.find((h: { gameType: string }) => h.gameType === 'trivia-clash');
      expect(trivia.score).toBe(200);
      // speed-math should remain from existing
      const math = history.find((h: { gameType: string }) => h.gameType === 'speed-math');
      expect(math.score).toBe(120);
      // word-blitz added from import
      const word = history.find((h: { gameType: string }) => h.gameType === 'word-blitz');
      expect(word.score).toBe(50);
    });

    it('takes max of totalGames and maxStreak', () => {
      seedData(); // total: 5, streak: 7
      const payload: ExportPayload = {
        version: 1, exportedAt: '', session: null,
        history: [], totalGames: 10, maxStreak: 3, achievements: [], shared: false,
      };
      importData(payload, 'merge');
      expect(store['gamespump_total_games']).toBe('10'); // max(5, 10)
      expect(store['gamespump_max_streak']).toBe('7'); // max(7, 3)
    });

    it('unions achievements keeping earliest unlock date', () => {
      seedData(); // first-game: 2026-04-01
      const payload: ExportPayload = {
        version: 1, exportedAt: '', session: null,
        history: [], totalGames: 0, maxStreak: 0,
        achievements: [
          { id: 'first-game', unlockedAt: '2026-03-01T00:00:00Z' }, // earlier
          { id: 'ten-games', unlockedAt: '2026-04-09T00:00:00Z' },
        ],
        shared: false,
      };
      importData(payload, 'merge');
      const achs = JSON.parse(store['gamespump_achievements']);
      expect(achs).toHaveLength(2);
      const firstGame = achs.find((a: { id: string }) => a.id === 'first-game');
      expect(firstGame.unlockedAt).toBe('2026-03-01T00:00:00Z'); // kept earlier
    });

    it('keeps existing session, does not overwrite', () => {
      seedData();
      const payload: ExportPayload = {
        version: 1, exportedAt: '', session: { playerId: 'p2', name: 'Bob', avatar: 'fox', color: '#ec4899' },
        history: [], totalGames: 0, maxStreak: 0, achievements: [], shared: false,
      };
      importData(payload, 'merge');
      const session = JSON.parse(store['gamespump_session']);
      expect(session.name).toBe('Alice'); // kept existing
    });

    it('imports session when none exists locally', () => {
      // don't seed — empty localStorage
      const payload: ExportPayload = {
        version: 1, exportedAt: '', session: { playerId: 'p2', name: 'Bob', avatar: 'fox', color: '#ec4899' },
        history: [], totalGames: 0, maxStreak: 0, achievements: [], shared: false,
      };
      importData(payload, 'merge');
      const session = JSON.parse(store['gamespump_session']);
      expect(session.name).toBe('Bob');
    });

    it('ORs the shared flag', () => {
      // no shared in store
      const payload: ExportPayload = {
        version: 1, exportedAt: '', session: null,
        history: [], totalGames: 0, maxStreak: 0, achievements: [], shared: true,
      };
      importData(payload, 'merge');
      expect(store['gamespump_shared']).toBe('true');
    });
  });

  describe('importData — replace', () => {
    it('overwrites all data', () => {
      seedData();
      const payload: ExportPayload = {
        version: 1, exportedAt: '', session: { playerId: 'p2', name: 'Bob', avatar: 'fox', color: '#ec4899' },
        history: [{ gameType: 'word-blitz', roomCode: '1111', score: 999, date: '2026-04-09T00:00:00Z' }],
        totalGames: 99, maxStreak: 50, achievements: [], shared: false,
      };
      importData(payload, 'replace');
      expect(JSON.parse(store['gamespump_session']).name).toBe('Bob');
      expect(JSON.parse(store['gamespump_history'])).toHaveLength(1);
      expect(store['gamespump_total_games']).toBe('99');
      expect(store['gamespump_max_streak']).toBe('50');
      expect(store['gamespump_shared']).toBeUndefined(); // shared was false
    });
  });

  describe('clearAllData', () => {
    it('removes all gamespump keys', () => {
      seedData();
      store['gamespump_analytics'] = '[]';
      store['gamespump_visitor_id'] = 'v123';
      store['gamespump_analytics_session'] = '{}';
      store['unrelated_key'] = 'keep';

      clearAllData();

      expect(store['gamespump_session']).toBeUndefined();
      expect(store['gamespump_history']).toBeUndefined();
      expect(store['gamespump_total_games']).toBeUndefined();
      expect(store['gamespump_analytics']).toBeUndefined();
      expect(store['gamespump_visitor_id']).toBeUndefined();
      expect(store['unrelated_key']).toBe('keep'); // untouched
    });
  });
});
