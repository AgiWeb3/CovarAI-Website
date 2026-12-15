import { readFile, writeFile } from 'node:fs/promises';
import { Resvg } from '@resvg/resvg-js';

const svg = await readFile(new URL('../public/og-cover.svg', import.meta.url), 'utf8');
const image = new Resvg(svg, { font: { loadSystemFonts: true, defaultFontFamily: 'DejaVu Sans' } }).render();
if (image.width !== 1200 || image.height !== 630) throw new Error('Share cover must be 1200 x 630 pixels.');
await writeFile(new URL('../public/og-cover.png', import.meta.url), image.asPng());
