import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const root = new URL('../', import.meta.url).pathname;
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const mdFiles = walk(join(root, 'docs')).filter((f) => /\.mdx?$/.test(f));
// URL each Markdown file serves (index.md -> /, projects/ace-id.md -> /projects/ace-id)
const routes = new Set(
  mdFiles.map((f) => {
    const rel = relative(join(root, 'docs'), f).split(sep).join('/').replace(/\.mdx?$/, '');
    return rel === 'index' ? '/' : '/' + rel.replace(/\/index$/, '');
  }),
);

test('every Markdown page is discoverable under docs/', () => {
  assert.ok(mdFiles.length >= 12, `expected full doc set, found ${mdFiles.length}`);
});

test('every page has a title and description', () => {
  for (const f of mdFiles) {
    const src = readFileSync(f, 'utf8');
    assert.match(src, /^---\n[\s\S]*?title:/m, `missing title: ${f}`);
    assert.match(src, /^---\n[\s\S]*?description:/m, `missing description: ${f}`);
  }
});

test('no internal link points at a missing page', () => {
  const broken = [];
  for (const f of mdFiles) {
    const src = readFileSync(f, 'utf8');
    for (const [, href] of src.matchAll(/\]\((\/[^)#\s]*)/g)) {
      if (!routes.has(href.replace(/\/$/, '') || '/')) broken.push(`${relative(root, f)} -> ${href}`);
    }
    for (const [, href] of src.matchAll(/href="(\/[^"#\s]*)"/g)) {
      if (!routes.has(href.replace(/\/$/, '') || '/')) broken.push(`${relative(root, f)} -> ${href}`);
    }
  }
  assert.deepEqual(broken, []);
});

test('brand palette and typefaces are defined', () => {
  const css = readFileSync(join(root, 'app/global.css'), 'utf8');
  assert.match(css, /#f5f1e8/i);
  assert.match(css, /#e66f20/i);
  assert.match(css, /Instrument Serif/);
  assert.match(css, /Satoshi/);
  assert.match(css, /prefers-reduced-motion/);
});

test('core Fumadocs wiring exists', () => {
  for (const p of ['source.config.ts', 'lib/source.ts', 'app/layout.tsx', 'app/(docs)/layout.tsx', 'app/(docs)/[[...slug]]/page.tsx']) {
    assert.equal(existsSync(join(root, p)), true, `missing ${p}`);
  }
});

test('ReactBits components are vendored with their license and notice', () => {
  for (const p of ['components/reactbits/SpotlightCard.jsx', 'components/reactbits/ShinyText.jsx', 'components/reactbits/LICENSE.md', 'components/reactbits/NOTICE.md']) {
    assert.equal(existsSync(join(root, p)), true, `missing ${p}`);
  }
  assert.match(readFileSync(join(root, 'components/reactbits/NOTICE.md'), 'utf8'), /DavidHDev\/react-bits/);
});
