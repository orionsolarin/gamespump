import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GAMES } from '@/lib/types';
import { GameLandingContent } from '@/components/GameLandingContent';

// ── Game details for SEO-rich content ───────────────────────────────────────

const GAME_DETAILS: Record<string, { howToPlay: string[]; keywords: string[] }> = {
  'quick-draw': {
    howToPlay: [
      'One player draws a word prompt on their screen',
      'Other players race to guess what\'s being drawn',
      'Faster guesses score more points',
      'Everyone takes turns drawing across multiple rounds',
    ],
    keywords: ['drawing game', 'pictionary online', 'multiplayer drawing', 'guess the drawing'],
  },
  'word-blitz': {
    howToPlay: [
      'A set of letters appears on screen',
      'Race to form as many valid words as possible',
      'Longer words score more points',
      'Submit words before the timer runs out — faster submissions get a speed bonus',
    ],
    keywords: ['word game', 'word racing', 'multiplayer word game', 'anagram game'],
  },
  'trivia-clash': {
    howToPlay: [
      'A trivia question appears with four answer choices',
      'Tap the correct answer as fast as you can',
      'Faster correct answers earn more points',
      'Questions span multiple categories and difficulty levels',
    ],
    keywords: ['trivia game', 'quiz game online', 'multiplayer trivia', 'trivia with friends'],
  },
  'memory-match': {
    howToPlay: [
      'A grid of face-down cards is revealed',
      'Players take turns flipping two cards at a time',
      'Match a pair to score points — faster matches earn a speed bonus',
      'Remember card positions from other players\' turns',
    ],
    keywords: ['memory game', 'card matching', 'multiplayer memory', 'concentration game'],
  },
  'this-or-that': {
    howToPlay: [
      'Two options are presented each round',
      'Pick the one you think most players will choose',
      'Match the majority to score points',
      'Faster votes in the majority earn bonus points',
    ],
    keywords: ['opinion game', 'would you rather', 'this or that game', 'party voting game'],
  },
  'speed-math': {
    howToPlay: [
      'A math problem appears with multiple choice answers',
      'Race to tap the correct answer first',
      'First correct answer gets the most points',
      'Problems get harder as the game progresses',
    ],
    keywords: ['math game', 'speed math', 'multiplayer math', 'mental math game'],
  },
  'emoji-battle': {
    howToPlay: [
      'A target emoji is shown at the top of the screen',
      'Find and tap the matching emoji in a grid of look-alikes',
      'Speed matters — first to find it scores the most',
      'Watch out for similar-looking decoys',
    ],
    keywords: ['emoji game', 'spot the emoji', 'visual search game', 'emoji find'],
  },
  'reaction-speed': {
    howToPlay: [
      'Wait for the screen to turn from red to GREEN',
      'Tap as fast as possible when you see green',
      'Tapping before green is a false start — you lose 50 points',
      '10 rounds — fastest reflexes win!',
    ],
    keywords: ['reaction time game', 'reflex test', 'speed test', 'reaction game multiplayer'],
  },
  'color-chaos': {
    howToPlay: [
      'Each round shows a color WORD printed in a different ink color',
      'Tap the button that matches the INK color, not the word!',
      'Faster correct answers earn a speed bonus on top of base points',
      '15 rounds — the player with the most points wins!',
    ],
    keywords: ['stroop test', 'color game', 'brain teaser', 'stroop effect', 'color challenge', 'reaction game'],
  },
  'lie-detector': {
    howToPlay: [
      'Each round, one player is the speaker',
      'The speaker makes a statement — it can be true or a lie',
      'Other players vote whether it\'s truth or a lie',
      'Correct guesses earn points — but the speaker earns points for every player they fool!',
    ],
    keywords: ['lie detector game', 'truth or lie', 'party deception game', 'social deduction game'],
  },
};

// ── Static params for SSG ───────────────────────────────────────────────────

export function generateStaticParams() {
  return GAMES.map((game) => ({ slug: game.id }));
}

// ── Dynamic metadata ────────────────────────────────────────────────────────

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const game = GAMES.find((g) => g.id === params.slug);
  if (!game) return {};

  const details = GAME_DETAILS[game.id];
  const title = `${game.name} — Free Multiplayer Party Game | GamesPump`;
  const description = `${game.description} Play ${game.name} free with ${game.minPlayers}-${game.maxPlayers} friends. No signup, no downloads — just open the link and play.`;

  return {
    title,
    description,
    keywords: details?.keywords,
    openGraph: {
      title,
      description,
      url: `https://gamespump.onrender.com/games/${game.id}`,
      siteName: 'GamesPump',
      images: [{ url: '/og', width: 1200, height: 630, alt: title }],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/og'],
    },
    alternates: {
      canonical: `https://gamespump.onrender.com/games/${game.id}`,
    },
  };
}

// ── Page component ──────────────────────────────────────────────────────────

export default function GameLandingPage({ params }: { params: { slug: string } }) {
  const game = GAMES.find((g) => g.id === params.slug);
  if (!game) notFound();

  const details = GAME_DETAILS[game.id];
  const otherGames = GAMES.filter((g) => g.id !== game.id);

  return (
    <>
      {/* JSON-LD structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'VideoGame',
            name: game.name,
            description: game.description,
            url: `https://gamespump.onrender.com/games/${game.id}`,
            genre: 'Party Game',
            numberOfPlayers: {
              '@type': 'QuantitativeValue',
              minValue: game.minPlayers,
              maxValue: game.maxPlayers,
            },
            playMode: 'MultiPlayer',
            gamePlatform: ['Web Browser', 'Mobile Browser'],
            applicationCategory: 'Game',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
              availability: 'https://schema.org/InStock',
            },
            isPartOf: {
              '@type': 'WebApplication',
              name: 'GamesPump',
              url: 'https://gamespump.onrender.com',
            },
          }),
        }}
      />
      <GameLandingContent
        game={game}
        howToPlay={details?.howToPlay ?? null}
        otherGames={otherGames}
      />
    </>
  );
}
