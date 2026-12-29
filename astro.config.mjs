import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { rehypeDemos } from './src/lib/rehype-demos.mjs';

const base = process.env.BLOG_BASE || '/';

export default defineConfig({
  base,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex, [rehypeDemos, { base }]],
    }),
  },
});
