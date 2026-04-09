/**
 * Import / Export player data (localStorage-based).
 *
 * All GamesPump localStorage keys:
 *   gamespump_session      – PlayerSession (JSON)
 *   gamespump_history      – GameResult[] (JSON, max 20)
 *   gamespump_total_games  – number (string)
 *   gamespump_max_streak   – number (string)
 *   gamespump_achievements – UnlockedAchievement[] (JSON)
 *   gamespump_shared       – "true" | absent
 *   gamespump_analytics    – AnalyticsEvent[] (JSON) — excluded (device-specific)
 *   gamespump_visitor_id   – string — excluded (device-specific)
 *   gamespump_analytics_session – JSON — excluded (device-specific)
 */

export interface ExportPayload {
  version: 1;
  exportedAt: string; // ISO
  session: unknown | null;
  history: unknown[];
  totalGames: number;
  maxStreak: number;
  achievements: unknown[];
  shared: boolean;
}

const EXPORTABLE_KEYS = [
  'gamespump_session',
  'gamespump_history',
  'gamespump_total_games',
  'gamespump_max_streak',
  'gamespump_achievements',
  'gamespump_shared',
] as const;

/** Gather all player data into a JSON-serialisable object. */
export function exportData(): ExportPayload {
  const get = (k: string) => {
    try { return localStorage.getItem(k); } catch { return null; }
  };

  const parseJSON = (raw: string | null) => {
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  };

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    session: parseJSON(get('gamespump_session')),
    history: parseJSON(get('gamespump_history')) ?? [],
    totalGames: parseInt(get('gamespump_total_games') ?? '0', 10) || 0,
    maxStreak: parseInt(get('gamespump_max_streak') ?? '0', 10) || 0,
    achievements: parseJSON(get('gamespump_achievements')) ?? [],
    shared: get('gamespump_shared') === 'true',
  };
}

/** Validate that a parsed object looks like ExportPayload. */
export function validatePayload(obj: unknown): obj is ExportPayload {
  if (!obj || typeof obj !== 'object') return false;
  const p = obj as Record<string, unknown>;
  if (p.version !== 1) return false;
  if (typeof p.exportedAt !== 'string') return false;
  if (!Array.isArray(p.history)) return false;
  if (typeof p.totalGames !== 'number') return false;
  if (typeof p.maxStreak !== 'number') return false;
  if (!Array.isArray(p.achievements)) return false;
  return true;
}

export type MergeStrategy = 'merge' | 'replace';

/**
 * Import player data.
 * - merge: keeps highest score per game, unions achievements, max of counters
 * - replace: overwrites everything
 */
export function importData(payload: ExportPayload, strategy: MergeStrategy = 'merge'): void {
  if (strategy === 'replace') {
    // Wipe and write
    for (const k of EXPORTABLE_KEYS) localStorage.removeItem(k);
    if (payload.session) localStorage.setItem('gamespump_session', JSON.stringify(payload.session));
    localStorage.setItem('gamespump_history', JSON.stringify(payload.history));
    localStorage.setItem('gamespump_total_games', String(payload.totalGames));
    localStorage.setItem('gamespump_max_streak', String(payload.maxStreak));
    localStorage.setItem('gamespump_achievements', JSON.stringify(payload.achievements));
    if (payload.shared) localStorage.setItem('gamespump_shared', 'true');
    return;
  }

  // --- Merge strategy ---

  // Session: keep existing if present, otherwise import
  const existingSession = localStorage.getItem('gamespump_session');
  if (!existingSession && payload.session) {
    localStorage.setItem('gamespump_session', JSON.stringify(payload.session));
  }

  // History: union by roomCode+gameType, keep highest score, cap at 20
  const existingHistory: Array<{ gameType: string; roomCode: string; score: number; date: string }> =
    (() => { try { return JSON.parse(localStorage.getItem('gamespump_history') ?? '[]'); } catch { return []; } })();

  const historyMap = new Map<string, typeof existingHistory[0]>();
  for (const r of existingHistory) {
    const key = `${r.roomCode}:${r.gameType}`;
    const existing = historyMap.get(key);
    if (!existing || r.score > existing.score) historyMap.set(key, r);
  }
  for (const r of payload.history as typeof existingHistory) {
    if (!r.gameType || !r.roomCode) continue;
    const key = `${r.roomCode}:${r.gameType}`;
    const existing = historyMap.get(key);
    if (!existing || r.score > existing.score) historyMap.set(key, r);
  }
  const merged = Array.from(historyMap.values())
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 20);
  localStorage.setItem('gamespump_history', JSON.stringify(merged));

  // Total games: max of both
  const existingTotal = parseInt(localStorage.getItem('gamespump_total_games') ?? '0', 10) || 0;
  localStorage.setItem('gamespump_total_games', String(Math.max(existingTotal, payload.totalGames)));

  // Max streak: max of both
  const existingStreak = parseInt(localStorage.getItem('gamespump_max_streak') ?? '0', 10) || 0;
  localStorage.setItem('gamespump_max_streak', String(Math.max(existingStreak, payload.maxStreak)));

  // Achievements: union by id, keep earliest unlock date
  const existingAch: Array<{ id: string; unlockedAt: string }> =
    (() => { try { return JSON.parse(localStorage.getItem('gamespump_achievements') ?? '[]'); } catch { return []; } })();
  const achMap = new Map<string, { id: string; unlockedAt: string }>();
  for (const a of existingAch) achMap.set(a.id, a);
  for (const a of payload.achievements as typeof existingAch) {
    if (!a.id) continue;
    const existing = achMap.get(a.id);
    if (!existing || new Date(a.unlockedAt) < new Date(existing.unlockedAt)) {
      achMap.set(a.id, a);
    }
  }
  localStorage.setItem('gamespump_achievements', JSON.stringify(Array.from(achMap.values())));

  // Shared: OR
  if (payload.shared) localStorage.setItem('gamespump_shared', 'true');
}

/** Trigger a file download of the export data. */
export function downloadExport(): void {
  const data = exportData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gamespump-data-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Copy export JSON to clipboard. Returns true on success. */
export async function copyExportToClipboard(): Promise<boolean> {
  try {
    const data = exportData();
    await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    return true;
  } catch {
    return false;
  }
}

/** Clear all GamesPump localStorage data (dangerous!). */
export function clearAllData(): void {
  for (const k of EXPORTABLE_KEYS) localStorage.removeItem(k);
  // Also clear analytics keys
  localStorage.removeItem('gamespump_analytics');
  localStorage.removeItem('gamespump_visitor_id');
  localStorage.removeItem('gamespump_analytics_session');
}
