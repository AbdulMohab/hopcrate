import type { MetadataRoute } from 'next';
const base = process.env.NEXT_PUBLIC_SITE_URL || (process.env.NETLIFY && process.env.URL) || 'http://localhost:3010';
export default function sitemap(): MetadataRoute.Sitemap { return ['', '/quote', '/track', '/services', '/prices', '/areas', '/how-it-works', '/business', '/about', '/drive', '/faq', '/claims', '/contact', '/privacy', '/terms'].map((p) => ({ url: base + p })); }
