import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

// Omogućava „Dodaj na početni ekran”: Od oka se otvara kao aplikacija, bez trake pregledača.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Od oka — dnevna igra procene',
    short_name: 'Od oka',
    description: 'Tri pitanja dnevno. Proceni od oka i uporedi se sa ostalima.',
    lang: 'sr-Latn',
    start_url: '/',
    display: 'standalone',
    background_color: '#F1ECE3',
    theme_color: '#C4401F',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
