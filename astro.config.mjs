// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages（プロジェクトサイト）で /portfolio 配下に配信する
export default defineConfig({
  site: 'https://bank-san.github.io',
  base: '/portfolio',
  trailingSlash: 'ignore',
});
