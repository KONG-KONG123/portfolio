const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {JSDOM} = require('jsdom');

test('the NOTHING cover loads first and later chapters can fetch their original and responsive images independently', () => {
  const base = path.resolve(__dirname, '../media/nothing');
  const html = fs.readFileSync(path.join(base, 'NOTHING-Phone-2-Pro.html'), 'utf8');
  const dom = new JSDOM(html);
  const document = dom.window.document;
  const cover = document.querySelector('#s01 .ph img');
  const preload = document.querySelector('link[rel="preload"][as="image"]');
  assert.equal(cover.getAttribute('fetchpriority'), 'high');
  assert.notEqual(cover.getAttribute('loading'), 'lazy');
  assert.equal(preload.getAttribute('href'), cover.getAttribute('src'));
  assert.equal(preload.getAttribute('imagesrcset'), cover.getAttribute('srcset'));
  assert.equal(preload.getAttribute('imagesizes'), cover.getAttribute('sizes'));
  assert.equal(document.querySelector('#ld'), null);

  const resources = new Set();
  for (const image of document.querySelectorAll('img[src]')) {
    if (image.closest('main') && image !== cover) assert.equal(image.getAttribute('loading'), 'lazy');
    assert.ok(Number(image.getAttribute('width')) > 0 && Number(image.getAttribute('height')) > 0);
    resources.add(image.getAttribute('src'));
    for (const candidate of (image.getAttribute('srcset') || '').split(',').filter(Boolean)) {
      resources.add(candidate.trim().split(/\s+/)[0]);
    }
  }
  for (const face of html.matchAll(/@font-face\{[^}]*?url\(([^)]+)\)/g)) resources.add(face[1]);
  for (const resource of resources) {
    const match = resource.match(/^assets\/[\w-]+\.([a-f0-9]{12})\.(?:webp|woff2)$/);
    assert.ok(match, resource);
    const bytes = fs.readFileSync(path.join(base, resource));
    assert.equal(createHash('sha256').update(bytes).digest('hex').slice(0, 12), match[1], resource);
  }
  dom.window.close();
});
