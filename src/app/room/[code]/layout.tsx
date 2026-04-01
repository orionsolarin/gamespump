import type { Metadata } from 'next';

interface Props {
  params: { code: string };
  children: React.ReactNode;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const code = params.code.toUpperCase();
  const title = `GamesPump Room ${code}`;
  const description = `Join the party! Room ${code} is live on GamesPump.`;
  const ogUrl = `https://gamespump.onrender.com/og/room/${params.code}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://gamespump.onrender.com/room/${params.code}`,
      siteName: 'GamesPump',
      images: [{ url: ogUrl, width: 1200, height: 630, alt: title }],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogUrl],
    },
  };
}

export default function RoomLayout({ children }: Props) {
  return children;
}
