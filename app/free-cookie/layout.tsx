import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Free Cookie',
  description: 'Totally safe observatory surprise.',
  robots: { index: false, follow: false },
};

export default function FreeCookieLayout({ children }: { children: React.ReactNode }) {
  return children;
}
