import type { Metadata } from 'next';

interface Props {
  params: { code: string };
  children: React.ReactNode;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const code = params.code.toUpperCase();
  const title = `Join GamesPump Room ${code}`;
  const description = `Jump into a live party game! Room ${code} is waiting for you. No signup, no downloads — just tap and play.`;
  const ogUrl = `https://gamespump.onrender.com/og/room/${params.code}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://gamespump.onrender.com/join/${params.code}`,
      siteName: 'GamesPump',
      images: [
        {
          url: ogUrl,
          width: 1200,
          height: 630,
          alt: `Join GamesPump Room ${code}`,
        },
      ],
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

export default function JoinLayout({ children }: Props) {
  return children;
}
