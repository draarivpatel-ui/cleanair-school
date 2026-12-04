import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The share card must point at a committed 1200x630 PNG that GitHub Pages
// publishes at one absolute URL for Open Graph and Twitter.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const CARD = 'https://aariv.xyz/cleanair-school/docs/og-preview.png';
const PNG_SIGNATURE = '89504e470d0a1a0a';

const meta = (key) => html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]+)"`))?.[1];

test('social card image is the canonical absolute URL for Open Graph and Twitter', () => {
  assert.equal(meta('og:image'), CARD);
  assert.equal(meta('twitter:image'), CARD);
  assert.equal(meta('twitter:card'), 'summary_large_image');
});

test('social card image file is committed as a 1200x630 PNG', () => {
  const relative = new URL(CARD).pathname.replace(/^\/cleanair-school\//, '');
  assert.ok(!relative.startsWith('/'), `card path must stay inside this repository: ${CARD}`);
  const png = fs.readFileSync(path.join(ROOT, relative));
  assert.equal(png.subarray(0, 8).toString('hex'), PNG_SIGNATURE, `${relative} is not a PNG`);
  assert.equal(png.readUInt32BE(16), 1200, `${relative} must be 1200 pixels wide`);
  assert.equal(png.readUInt32BE(20), 630, `${relative} must be 630 pixels tall`);
});
