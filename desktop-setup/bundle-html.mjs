import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const distDir = path.join(root, 'dist');
const pubDir = path.join(root, 'public');

const dataUri = (filePath, mime) =>
  `data:${mime};base64,${fs.readFileSync(filePath).toString('base64')}`;

let html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

// Strip PWA tags that don't work when opened offline via file://
html = html
  .replace(/<link[^>]+rel=["']manifest["'][^>]*>/gi, '')
  .replace(/<script[^>]+id=["']vite-plugin-pwa:register-sw["'][^>]*>[\s\S]*?<\/script>/gi, '')
  .replace(/<script[^>]+src=["'][^"']*registerSW\.js["'][^>]*>\s*<\/script>/gi, '');

// Inline stylesheets
const inlineCss = (match, href) => {
  const full = path.join(distDir, href.replace(/^\/+/, ''));
  return fs.existsSync(full) ? `<style>${fs.readFileSync(full, 'utf8')}</style>` : match;
};
html = html
  .replace(/<link[^>]+rel=["']stylesheet["'][^>]+href=["']([^"']+)["'][^>]*>/gi, inlineCss)
  .replace(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']stylesheet["'][^>]*>/gi, inlineCss);

const coverUri = dataUri(path.join(pubDir, 'hirtistan-cover.jpg'), 'image/jpeg');
const iconUri = dataUri(path.join(pubDir, 'pwa-192x192.png'), 'image/png');
const appleUri = dataUri(path.join(pubDir, 'apple-touch-icon.png'), 'image/png');

// Inline module JS with hoisted image data URIs
html = html.replace(/<script[^>]+src=["']([^"']+)["'][^>]*>\s*<\/script>/gi, (match, src) => {
  const full = path.join(distDir, src.replace(/^\/+/, ''));
  if (!fs.existsSync(full)) return match;
  let js = fs.readFileSync(full, 'utf8');
  js = js
    .replaceAll('"/hirtistan-cover.jpg"', '__HIRT_COVER__')
    .replaceAll("'/hirtistan-cover.jpg'", '__HIRT_COVER__')
    .replaceAll('"/pwa-192x192.png"', '__HIRT_ICON__')
    .replaceAll("'/pwa-192x192.png'", '__HIRT_ICON__')
    .replaceAll('</script', '<\\/script');
  return `<script type="module">const __HIRT_COVER__="${coverUri}",__HIRT_ICON__="${iconUri}";\n${js}</script>`;
});

html = html
  .replaceAll('"/hirtistan-cover.jpg"', `"${coverUri}"`)
  .replaceAll('"/pwa-192x192.png"', `"${iconUri}"`)
  .replaceAll('"/apple-touch-icon.png"', `"${appleUri}"`);

const outPub = path.join(pubDir, 'hirtistan-simulator.html');
const outGame = path.join(root, 'desktop-setup', 'game.html');
fs.writeFileSync(outPub, html, 'utf8');
fs.copyFileSync(outPub, outGame);
console.log('Bundled standalone HTML:', (fs.statSync(outPub).size / (1024 * 1024)).toFixed(2), 'MB');
