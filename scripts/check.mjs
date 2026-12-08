// Sanity check for the static site: every local link/asset exists, and each page has core meta tags.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pages = ['index.html', 'private-dining.html', 'the-x-table.html', 'brand-partnerships.html'];
const required = ['<title>', 'name="description"', 'rel="canonical"', 'property="og:title"', 'property="og:image"', 'name="twitter:card"', 'name="viewport"'];
let errors = 0;
const fail = (m) => { console.error('✗ ' + m); errors++; };

for (const p of pages) {
  const html = readFileSync(join(root, p), 'utf8');
  for (const r of required) if (!html.includes(r)) fail(`${p}: missing ${r}`);
  if (/lucy\.mellob/i.test(html)) fail(`${p}: old Instagram handle @lucy.mellob found`);
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const u = m[1];
    if (/^(https?:|mailto:|tel:|data:)/.test(u)) continue;
    if (u.startsWith('#')) { if (u.length > 1 && !ids.has(u.slice(1))) fail(`${p}: anchor ${u} has no target`); continue; }
    const [path, hash] = u.split('#');
    const clean = path.replace(/^\//, '');
    const candidates = clean === '' ? ['index.html'] : [clean, clean + '.html'];
    if (u.startsWith('/_vercel/')) continue;
    if (!candidates.some((c) => existsSync(join(root, c)))) { fail(`${p}: missing local file for ${u}`); continue; }
    if (hash && clean.endsWith('') ) {
      const target = candidates.find((c) => existsSync(join(root, c)) && c.endsWith('.html'));
      if (target && !readFileSync(join(root, target), 'utf8').includes(`id="${hash}"`)) fail(`${p}: ${u} → no #${hash} on target`);
    }
  }
}
for (const p of ['sitemap.xml', 'robots.txt', 'css/site.css', 'js/site.js']) if (!existsSync(join(root, p))) fail(`missing ${p}`);
if (errors) { console.error(`\n${errors} problem(s) found`); process.exit(1); }
console.log(`✓ ${pages.length} pages checked: meta tags present, all local links and assets resolve.`);
