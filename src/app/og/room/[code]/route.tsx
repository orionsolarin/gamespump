import { ImageResponse } from 'next/og';

export async function GET(
  _request: Request,
  { params }: { params: { code: string } },
) {
  const roomCode = params.code.toUpperCase();

  // Try to fetch live player count from the room API
  let playerCount = 0;
  let gameName: string | null = null;
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://gamespump.onrender.com';
    const res = await fetch(`${baseUrl}/api/rooms/${params.code}`, {
      next: { revalidate: 0 },
    });
    if (res.ok) {
      const data = await res.json();
      playerCount = data.room?.players?.length ?? 0;
      gameName = data.room?.selectedGame?.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()) ?? null;
    }
  } catch {
    // Fallback — just show the room code
  }

  const subtitle = playerCount > 0
    ? `${playerCount} player${playerCount !== 1 ? 's' : ''} waiting${gameName ? ` · ${gameName}` : ''}`
    : 'Waiting for players…';

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 30%, #ec4899 70%, #f97316 100%)',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Decorative icons */}
        <div style={{ position: 'absolute', top: '40px', left: '60px', fontSize: '56px', opacity: 0.25, display: 'flex' }}>🎲</div>
        <div style={{ position: 'absolute', top: '80px', right: '80px', fontSize: '48px', opacity: 0.25, display: 'flex' }}>🎯</div>
        <div style={{ position: 'absolute', bottom: '60px', left: '100px', fontSize: '40px', opacity: 0.25, display: 'flex' }}>🏆</div>
        <div style={{ position: 'absolute', bottom: '80px', right: '60px', fontSize: '52px', opacity: 0.25, display: 'flex' }}>🎮</div>

        {/* Main content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div
            style={{
              fontSize: '40px',
              fontWeight: 700,
              color: 'rgba(255,255,255,0.85)',
              display: 'flex',
            }}
          >
            🎮 GamesPump
          </div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: 600,
              color: 'rgba(255,255,255,0.7)',
              display: 'flex',
              marginBottom: '16px',
            }}
          >
            Join my game!
          </div>
          <div
            style={{
              padding: '24px 64px',
              background: 'rgba(255,255,255,0.15)',
              borderRadius: '24px',
              fontSize: '80px',
              fontWeight: 900,
              color: 'white',
              letterSpacing: '0.15em',
              display: 'flex',
              textShadow: '0 4px 12px rgba(0,0,0,0.3)',
            }}
          >
            {roomCode}
          </div>
          <div
            style={{
              marginTop: '16px',
              fontSize: '24px',
              fontWeight: 500,
              color: 'rgba(255,255,255,0.7)',
              display: 'flex',
            }}
          >
            {subtitle}
          </div>
          <div
            style={{
              marginTop: '24px',
              padding: '12px 36px',
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '20px',
              fontSize: '20px',
              fontWeight: 600,
              color: 'white',
              display: 'flex',
            }}
          >
            No signup · No downloads · Just play
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  );
}
