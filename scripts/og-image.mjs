// Draws the link preview picture (public/og.png, 1200×630) that LinkedIn, WhatsApp, Slack and others show
// when someone shares the site. Run it again after changing your name or headline in src/data/cv.ts:
//
//   node scripts/og-image.mjs
//
// The text is set in Inter, so Inter must be installed on this computer (otherwise a fallback font is used).
import sharp from 'sharp';
import { profile } from '../src/data/cv.ts';

const W = 1200;
const H = 630;
const host = new URL('https://michalopoulos.dev').host;
const topics = 'Power electronics · Embedded systems · Car software · Security';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="green" cx="1" cy="0" r="0.75">
      <stop offset="0" stop-color="#2eee66" stop-opacity="0.32"/>
      <stop offset="1" stop-color="#2eee66" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="blue" cx="0" cy="1" r="0.6">
      <stop offset="0" stop-color="#3b6cff" stop-opacity="0.18"/>
      <stop offset="1" stop-color="#3b6cff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="#212121"/>
  <rect width="100%" height="100%" fill="url(#green)"/>
  <rect width="100%" height="100%" fill="url(#blue)"/>

  <path d="M80 118 l14 -38 l14 38 l14 -38 l14 38 l14 -38" fill="none" stroke="#73f298" stroke-width="9"
        stroke-linecap="round" stroke-linejoin="round"/>

  <g font-family="Inter, Inter Variable, Helvetica Neue, Arial, sans-serif">
    <text x="80" y="300" font-size="78" font-weight="500" fill="#2eee66" letter-spacing="-1">${esc(profile.name)}</text>
    <text x="80" y="372" font-size="34" font-weight="300" fill="#ffffff">${esc(profile.headline)}</text>
    <text x="80" y="428" font-size="26" font-weight="300" fill="#b5b5b5">${esc(topics)}</text>
    <rect x="80" y="520" width="48" height="4" fill="#2eee66"/>
    <text x="80" y="566" font-size="28" font-weight="400" fill="#ffffff">${esc(host)}</text>
  </g>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(new URL('../public/og.png', import.meta.url).pathname);
console.log('Wrote public/og.png');
