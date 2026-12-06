import { defineConfig, defineDocs } from 'fumadocs-mdx/config';

// The existing docs/ tree stays the canonical Markdown source.
export const docs = defineDocs({
  dir: 'docs',
});

export default defineConfig();
