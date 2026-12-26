import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Hopcrate | Same-day courier', template: '%s | Hopcrate' },
  description: 'Get a courier price in seconds, book a pickup and follow the van to the door. An example same-day courier website by Progriso.',
};
export const viewport: Viewport = { themeColor: '#FF5B1A' };
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head><link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossOrigin="" /><link rel="preload" href="/fonts/figtree.woff2" as="font" type="font/woff2" crossOrigin="" /></head>
      <body>{children}</body>
    </html>
  );
}
