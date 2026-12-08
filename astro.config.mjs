// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';

const lazyMarkdownMedia = () => {
  return (tree) => {
    const visit = (node) => {
      if (!node || typeof node !== 'object') return;

      if (node.type === 'element' && node.tagName === 'img') {
        node.properties ||= {};
        node.properties.loading ||= 'lazy';
        node.properties.decoding ||= 'async';
      }

      if (Array.isArray(node.children)) {
        node.children.forEach(visit);
      }
    };

    visit(tree);
  };
};

// https://astro.build/config
export default defineConfig({
  site: 'https://meshan.dev',
  trailingSlash: 'always',
  compressHTML: true,
  integrations: [
    sitemap({
      // Single-segment Shipped subpages are compatibility aliases.
      filter: (url) => !/^\/shipped\/[^/]+\/$/.test(new URL(url).pathname),
    }),
  ],
  markdown: {
    processor: unified(),
    rehypePlugins: [lazyMarkdownMedia],
    shikiConfig: {
      theme: 'github-dark',
      wrap: false,
    },
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
});
