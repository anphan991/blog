import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Cormorant_Garamond } from 'next/font/google';
import './globals.css';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import GraphPaperCanvas from '@/components/GraphPaperCanvas';
import BrainrotLoader from '@/components/BrainrotLoader';
import QuickJumpPalette from '@/components/QuickJumpPalette';
import { getAllSearchItems } from '@/lib/content';

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-mono',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ['latin', 'vietnamese'],
  variable: '--font-serif',
  display: 'swap',
  style: ['normal', 'italic'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://kanp9.io.vn'),
  title: {
    default: 'Hello World!',
    template: '%s | An Phan',
  },
  description:
    ":0",
  manifest: '/favicon_io/site.webmanifest',
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: 'An Phan (@anphan991)',
    title: 'An Phan (@anphan991) — InfoSec, Applied Crypto & Systems Studio',
    description:
      'Interactive InfoSec portfolio, Wazuh Home SOC Lab, Zero-Trust e-Gov PKI, RFID Vault, and FallGuard AI.',
    url: 'https://kanp9.io.vn',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'An Phan (@anphan991) — InfoSec & Systems',
    description:
      'Zero-Trust PKI, Wazuh SOC Lab, ESP32 RFID Vault & FallGuard Spatial Care.',
  },
  icons: {
    icon: [
      { url: '/favicon_io/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon_io/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [{ url: '/favicon_io/apple-touch-icon.png' }],
  },
};

// Default to Dark CRT Console over Studio Grid unless user explicitly saved 'light'
const THEME_INIT_SCRIPT = `(function(){try{var saved=localStorage.getItem('ap-theme');var isLight=saved==='light';var r=document.documentElement;r.classList.toggle('light-theme',isLight);r.classList.toggle('dark',!isLight);r.dataset.theme=isLight?'light':'dark';r.style.colorScheme=isLight?'light':'dark';}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const searchItems = getAllSearchItems();
  const enableVercelTelemetry =
    process.env.VERCEL === '1' && process.env.NODE_ENV === 'production';

  return (
    <html lang="vi" className="dark" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        suppressHydrationWarning
        className={`${inter.variable} ${jetbrainsMono.variable} ${cormorant.variable} font-sans antialiased`}
      >
        <GraphPaperCanvas />
        <BrainrotLoader />
        <QuickJumpPalette items={searchItems} />
        {children}
        {enableVercelTelemetry && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
