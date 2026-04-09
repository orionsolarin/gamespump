'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  exportData,
  validatePayload,
  importData,
  downloadExport,
  copyExportToClipboard,
  clearAllData,
  ExportPayload,
  MergeStrategy,
} from '@/lib/dataPortability';

type Tab = 'export' | 'import';
type ImportStatus = 'idle' | 'preview' | 'success' | 'error';

function BackgroundDecor() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-float-slow" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-fuchsia-600/15 rounded-full blur-3xl animate-float-medium" />
    </div>
  );
}

function ExportTab() {
  const [data, setData] = useState<ExportPayload | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setData(exportData());
  }, []);

  async function handleCopy() {
    const ok = await copyExportToClipboard();
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  if (!data) return null;

  const isEmpty = data.totalGames === 0 && data.history.length === 0;

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="glass rounded-2xl p-4">
        <p className="text-xs text-white/30 font-body uppercase tracking-wider mb-3">Your Data</p>
        {isEmpty ? (
          <p className="text-white/50 text-sm font-body">No data yet — play some games first!</p>
        ) : (
          <div className="space-y-2 text-sm font-body text-white/70">
            <div className="flex justify-between">
              <span>Games played</span>
              <span className="text-white font-semibold">{data.totalGames}</span>
            </div>
            <div className="flex justify-between">
              <span>Game history entries</span>
              <span className="text-white font-semibold">{data.history.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Achievements unlocked</span>
              <span className="text-white font-semibold">{data.achievements.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Max streak</span>
              <span className="text-white font-semibold">{data.maxStreak}</span>
            </div>
            {!!data.session && (
              <div className="flex justify-between">
                <span>Player profile</span>
                <span className="text-emerald-400 font-semibold">✓ saved</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      {!isEmpty && (
        <div className="flex gap-3">
          <button
            onClick={downloadExport}
            className="flex-1 py-3 px-4 rounded-2xl font-display font-semibold text-sm
              bg-gradient-to-r from-purple-600 to-pink-500 text-white
              active:scale-[0.98] transition-all [touch-action:manipulation]"
          >
            💾 Download JSON
          </button>
          <button
            onClick={handleCopy}
            className="flex-1 py-3 px-4 rounded-2xl font-display font-semibold text-sm
              glass text-white/80 hover:bg-white/10
              active:scale-[0.98] transition-all [touch-action:manipulation]"
          >
            {copied ? '✅ Copied!' : '📋 Copy'}
          </button>
        </div>
      )}

      {/* Raw preview */}
      {!isEmpty && (
        <details className="glass rounded-2xl overflow-hidden">
          <summary className="px-4 py-3 text-xs text-white/40 font-body cursor-pointer hover:text-white/60 transition-colors">
            Raw JSON preview
          </summary>
          <pre className="px-4 pb-4 text-xs text-white/50 font-mono overflow-x-auto max-h-64 overflow-y-auto">
            {JSON.stringify(data, null, 2)}
          </pre>
        </details>
      )}
    </div>
  );
}

function ImportTab() {
  const [status, setStatus] = useState<ImportStatus>('idle');
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<ExportPayload | null>(null);
  const [strategy, setStrategy] = useState<MergeStrategy>('merge');
  const [pasteText, setPasteText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processPayload = useCallback((raw: string) => {
    try {
      const parsed = JSON.parse(raw);
      if (!validatePayload(parsed)) {
        setError('Invalid file format — not a GamesPump export.');
        setStatus('error');
        return;
      }
      setPreview(parsed);
      setStatus('preview');
      setError('');
    } catch {
      setError('Could not parse JSON.');
      setStatus('error');
    }
  }, []);

  function handleFile(file: File) {
    if (!file.name.endsWith('.json') && file.type !== 'application/json') {
      setError('Please select a .json file.');
      setStatus('error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => processPayload(reader.result as string);
    reader.onerror = () => { setError('Failed to read file.'); setStatus('error'); };
    reader.readAsText(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function handlePaste() {
    if (!pasteText.trim()) return;
    processPayload(pasteText.trim());
  }

  function doImport() {
    if (!preview) return;
    importData(preview, strategy);
    setStatus('success');
  }

  function reset() {
    setStatus('idle');
    setError('');
    setPreview(null);
    setPasteText('');
  }

  if (status === 'success') {
    return (
      <div className="glass rounded-2xl p-8 text-center">
        <p className="text-4xl mb-3">✅</p>
        <p className="text-white font-display font-semibold text-lg mb-1">Import Complete!</p>
        <p className="text-white/50 text-sm font-body mb-4">
          Data {strategy === 'merge' ? 'merged' : 'replaced'} successfully.
        </p>
        <button
          onClick={reset}
          className="px-6 py-2 rounded-xl glass text-white/70 text-sm font-body hover:bg-white/10 transition-all"
        >
          Import more
        </button>
      </div>
    );
  }

  if (status === 'preview' && preview) {
    return (
      <div className="space-y-4">
        <div className="glass rounded-2xl p-4">
          <p className="text-xs text-white/30 font-body uppercase tracking-wider mb-3">Import Preview</p>
          <div className="space-y-2 text-sm font-body text-white/70">
            <div className="flex justify-between">
              <span>Games played</span>
              <span className="text-white font-semibold">{preview.totalGames}</span>
            </div>
            <div className="flex justify-between">
              <span>History entries</span>
              <span className="text-white font-semibold">{preview.history.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Achievements</span>
              <span className="text-white font-semibold">{preview.achievements.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Exported on</span>
              <span className="text-white/60">{new Date(preview.exportedAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Strategy picker */}
        <div className="glass rounded-2xl p-4">
          <p className="text-xs text-white/30 font-body uppercase tracking-wider mb-3">Import Mode</p>
          <div className="flex gap-2">
            <button
              onClick={() => setStrategy('merge')}
              className={`flex-1 py-2 px-3 rounded-xl text-sm font-body transition-all ${
                strategy === 'merge'
                  ? 'bg-purple-600/40 text-white ring-1 ring-purple-400/50'
                  : 'glass text-white/50 hover:bg-white/10'
              }`}
            >
              🔀 Merge
              <p className="text-xs text-white/40 mt-0.5">Keeps best of both</p>
            </button>
            <button
              onClick={() => setStrategy('replace')}
              className={`flex-1 py-2 px-3 rounded-xl text-sm font-body transition-all ${
                strategy === 'replace'
                  ? 'bg-red-600/40 text-white ring-1 ring-red-400/50'
                  : 'glass text-white/50 hover:bg-white/10'
              }`}
            >
              🔄 Replace
              <p className="text-xs text-white/40 mt-0.5">Overwrites everything</p>
            </button>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={doImport}
            className="flex-1 py-3 px-4 rounded-2xl font-display font-semibold text-sm
              bg-gradient-to-r from-emerald-600 to-teal-500 text-white
              active:scale-[0.98] transition-all [touch-action:manipulation]"
          >
            {strategy === 'merge' ? '🔀 Merge Data' : '🔄 Replace Data'}
          </button>
          <button
            onClick={reset}
            className="py-3 px-4 rounded-2xl font-display font-semibold text-sm
              glass text-white/60 hover:bg-white/10
              active:scale-[0.98] transition-all [touch-action:manipulation]"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`glass rounded-2xl p-8 text-center cursor-pointer transition-all
          ${isDragging ? 'ring-2 ring-purple-400/50 bg-purple-500/10' : 'hover:bg-white/5'}`}
      >
        <p className="text-3xl mb-2">{isDragging ? '📥' : '📁'}</p>
        <p className="text-white/70 font-body text-sm">
          {isDragging ? 'Drop your file here' : 'Drag & drop a JSON file, or click to browse'}
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
      </div>

      {/* Paste option */}
      <div className="glass rounded-2xl p-4">
        <p className="text-xs text-white/30 font-body uppercase tracking-wider mb-2">Or paste JSON</p>
        <textarea
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder='{"version":1, ...}'
          rows={4}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2
            text-sm font-mono text-white/70 placeholder:text-white/20
            focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/30
            resize-none transition-all"
        />
        {pasteText.trim() && (
          <button
            onClick={handlePaste}
            className="mt-2 w-full py-2 rounded-xl text-sm font-body
              glass text-white/70 hover:bg-white/10 transition-all"
          >
            Parse JSON
          </button>
        )}
      </div>

      {/* Error */}
      {status === 'error' && (
        <div className="glass rounded-2xl p-4 ring-1 ring-red-500/30 bg-red-500/5">
          <p className="text-red-400 text-sm font-body">⚠️ {error}</p>
        </div>
      )}
    </div>
  );
}

function DangerZone() {
  const [confirmClear, setConfirmClear] = useState(false);
  const [cleared, setCleared] = useState(false);

  function handleClear() {
    clearAllData();
    setCleared(true);
    setConfirmClear(false);
    setTimeout(() => setCleared(false), 3000);
  }

  return (
    <div className="mt-8">
      <p className="text-xs text-red-400/50 font-body uppercase tracking-wider mb-2">Danger Zone</p>
      {cleared ? (
        <div className="glass rounded-2xl p-4 text-center">
          <p className="text-white/60 text-sm font-body">🗑️ All data cleared.</p>
        </div>
      ) : confirmClear ? (
        <div className="glass rounded-2xl p-4 ring-1 ring-red-500/30">
          <p className="text-white/70 text-sm font-body mb-3">
            This will delete all your scores, achievements, and profile. This cannot be undone.
          </p>
          <div className="flex gap-2">
            <button
              onClick={handleClear}
              className="flex-1 py-2 rounded-xl text-sm font-semibold bg-red-600/60 text-white
                active:scale-[0.98] transition-all"
            >
              Yes, delete everything
            </button>
            <button
              onClick={() => setConfirmClear(false)}
              className="flex-1 py-2 rounded-xl text-sm glass text-white/60 hover:bg-white/10 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setConfirmClear(true)}
          className="w-full py-2 rounded-2xl text-sm font-body
            glass text-red-400/60 hover:text-red-400 hover:bg-red-500/5 transition-all"
        >
          🗑️ Clear all data
        </button>
      )}
    </div>
  );
}

export default function DataPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('export');

  return (
    <main className="min-h-[100dvh] flex flex-col items-center px-6 py-10 relative">
      <BackgroundDecor />

      <div className="relative z-10 w-full max-w-sm mx-auto">
        {/* Back button */}
        <button
          onClick={() => router.push('/')}
          className="flex items-center gap-1.5 text-white/40 hover:text-white/70 transition-colors text-sm font-body mb-6"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-display font-bold text-white mb-1">💾 Your Data</h1>
          <p className="text-white/40 text-sm font-body">Export, import, or clear your game data</p>
        </div>

        {/* Tab switcher */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setTab('export')}
            className={`flex-1 py-2 rounded-xl text-sm font-display font-semibold transition-all ${
              tab === 'export'
                ? 'bg-purple-600/40 text-white ring-1 ring-purple-400/40'
                : 'glass text-white/50 hover:bg-white/10'
            }`}
          >
            📤 Export
          </button>
          <button
            onClick={() => setTab('import')}
            className={`flex-1 py-2 rounded-xl text-sm font-display font-semibold transition-all ${
              tab === 'import'
                ? 'bg-purple-600/40 text-white ring-1 ring-purple-400/40'
                : 'glass text-white/50 hover:bg-white/10'
            }`}
          >
            📥 Import
          </button>
        </div>

        {tab === 'export' ? <ExportTab /> : <ImportTab />}

        <DangerZone />

        <footer className="text-center text-white/20 text-xs font-body pt-8 pb-2">
          Made with 🎮 by GamesPump
        </footer>
      </div>
    </main>
  );
}
