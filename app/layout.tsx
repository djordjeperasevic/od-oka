import type { Metadata, Viewport } from 'next';
import '@fontsource/bricolage-grotesque/500.css';
import '@fontsource/bricolage-grotesque/700.css';
import '@fontsource/bricolage-grotesque/800.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/caveat/600.css';
import '@fontsource/caveat/700.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/700.css';
import './globals.css';
import { AppProvider } from '@/lib/store';
import TopTint from '@/components/TopTint';
import DeskNav from '@/components/DeskNav';

export const metadata: Metadata = {
  title: 'Od oka — dnevna igra procene',
  description: 'Tri pitanja dnevno. Proceni od oka, vidi koliko si promašio i uporedi se sa celom Srbijom.',
  openGraph: { title: 'Od oka', description: 'Pogađaj odokativno. Tri nova pitanja svakog dana u ponoć.', locale: 'sr_RS', type: 'website' },
  icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'Od oka', statusBarStyle: 'default' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#C4401F' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sr-Latn">
      <body>
        <TopTint />
        <AppProvider>
          <div className="app"><DeskNav />{children}</div>
        </AppProvider>
      </body>
    </html>
  );
}
