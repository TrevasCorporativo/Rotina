import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Forja — Rotina, Fé e Propósito',
    short_name: 'Forja',
    description: 'Organize sua rotina, foco, finanças e crescimento espiritual.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0c1015',
    theme_color: '#268675',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}

