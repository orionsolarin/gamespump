'use client';

import Link from 'next/link';
import { useLocale } from '@/lib/i18n';

interface GameInfo {
  id: string;
  name: string;
  description: string;
  minPlayers: number;
  maxPlayers: number;
  durationMinutes: string;
  color: string;
}

export function GameLandingContent({
  game,
  howToPlay,
  otherGames,
}: {
  game: GameInfo;
  howToPlay: string[] | null;
  otherGames: GameInfo[];
}) {
  const { t } = useLocale();
  const gameName = t('game.name.' + game.id);
  const gameDesc = t('game.desc.' + game.id);

  return (
    <main className="min-h-[100dvh] flex flex-col px-6 py-12 relative">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-80 h-80 bg-purple-600/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-64 h-64 bg-fuchsia-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-lg mx-auto">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-white/40 text-sm hover:text-white/60 transition-colors mb-8"
        >
          {t('game.allGames')}
        </Link>

        {/* Hero */}
        <div className="mb-8">
          {/* Game cover image */}
          <div className="w-full h-48 rounded-2xl overflow-hidden mb-6 bg-white/5">
            <img
              src={`/images/games/${game.id}.webp`}
              alt={gameName}
              className="w-full h-full object-cover"
            />
          </div>

          <h1 className="font-display font-black text-3xl text-white mb-3">
            {gameName}
          </h1>
          <p className="text-white/60 text-base leading-relaxed mb-4">
            {gameDesc}
          </p>

          {/* Stats */}
          <div className="flex items-center gap-4 text-white/40 text-sm">
            <span>👥 {game.minPlayers}–{game.maxPlayers} {t('common.players')}</span>
            <span>⏱ {game.durationMinutes} {t('common.min')}</span>
            <span>{t('common.mobileFriendly')}</span>
          </div>
        </div>

        {/* How to Play */}
        {howToPlay && (
          <div className="mb-8">
            <h2 className="font-display font-bold text-lg text-white mb-4">
              {t('game.howToPlay')}
            </h2>
            <ol className="space-y-3">
              {howToPlay.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex-shrink-0 w-7 h-7 rounded-full bg-purple-500/20 text-purple-300 text-sm font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <span className="text-white/60 text-sm leading-relaxed pt-0.5">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* CTA */}
        <div className="space-y-3">
          <Link
            href={`/?game=${game.id}`}
            className="w-full py-4 px-6 rounded-2xl font-display font-semibold text-lg
              bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white
              shadow-lg shadow-purple-500/25
              active:scale-[0.98] transition-all duration-200
              flex items-center justify-center gap-2"
          >
            {t('game.playNow').replace('{name}', gameName)}
          </Link>
          <p className="text-center text-white/25 text-xs">
            {t('game.noSignup')}
          </p>
        </div>

        {/* Other games */}
        <div className="mt-12 pt-8 border-t border-white/5">
          <h2 className="font-display font-bold text-base text-white/60 mb-4">
            {t('game.moreGames')}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {otherGames.map((g) => (
              <Link
                key={g.id}
                href={`/games/${g.id}`}
                className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] transition-colors"
              >
                <div className="w-full h-20 rounded-lg overflow-hidden mb-2 bg-white/5">
                  <img
                    src={`/images/games/${g.id}.webp`}
                    alt={t('game.name.' + g.id)}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <h3 className="font-semibold text-sm text-white/70">{t('game.name.' + g.id)}</h3>
                <p className="text-white/30 text-xs mt-0.5">{g.minPlayers}-{g.maxPlayers} {t('common.players')}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center">
          <p className="text-white/20 text-xs">
            {t('game.footer')}
          </p>
        </footer>
      </div>
    </main>
  );
}
