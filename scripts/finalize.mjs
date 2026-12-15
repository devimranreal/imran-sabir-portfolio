import { readFile, writeFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { render, profile } from '../.build-ssr/entry-server.js';

const siteUrl = process.env.SITE_URL || profile.seo.siteUrl;
const base = siteUrl ? new URL(siteUrl) : null;
if (base && !['http:', 'https:'].includes(base.protocol)) throw new Error('SITE_URL must use HTTP or HTTPS.');

const data = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.title,
  description: profile.seo.description,
  address: { '@type': 'PostalAddress', addressLocality: 'Lahore', addressCountry: 'PK' },
  sameAs: [profile.contact.instagram, profile.contact.tiktok],
  ...(base ? { url: base.href, image: new URL(profile.portrait.webp, base).href } : {}),
};
const htmlEscape = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const metadata = [
  `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`,
];
const title = htmlEscape(`${profile.name} | ${profile.title}`);
let html = (await readFile('dist/index.html', 'utf8'))
  .replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`)
  .replace(/(<meta name="description" content=")[^"]*/g, (_, start) => start + htmlEscape(profile.seo.description))
  .replace(/(<meta property="og:title" content=")[^"]*/g, (_, start) => start + title)
  .replace(/(<meta property="og:description" content=")[^"]*/g, (_, start) => start + htmlEscape(profile.seo.shareDescription));
if (base) {
  const url = htmlEscape(base.href);
  const shareImage = htmlEscape(new URL('/assets/posters/01-underwater.jpg', base).href);
  html = html.replace('content="/assets/posters/01-underwater.jpg"', `content="${shareImage}"`);
  metadata.push(`<link rel="canonical" href="${url}"><meta property="og:url" content="${url}">`);
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}</loc></url></urlset>\n`);
  await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', base).href}\n`);
}
html = html.replace('<!--site-metadata-->', () => metadata.join('\n    ')).replace('<!--app-html-->', render);
await writeFile('dist/index.html', html);

const deployed = await readdir('dist', { recursive: true, withFileTypes: true });
const maxBytes = 25 * 1024 * 1024;
for (const item of deployed.filter((entry) => entry.isFile())) {
  const file = join(item.parentPath, item.name);
  if ((await stat(file)).size >= maxBytes) throw new Error(`Deployment asset must be below 25 MiB: ${file}`);
}
console.log(`Prerendered portfolio and checked ${deployed.filter((entry) => entry.isFile()).length} files against the 25 MiB limit.`);
