import { copyFile, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitepress";
import tailwindcss from "@tailwindcss/vite";
import { BLUESKY_ICON, INSTAGRAM_ICON, EMAIL_ICON } from "./social-icons.js";
import {
  AERO_DOCK_URL, BLUESKY, DOCS_PATHS, LANGUAGE, SITE, SITE_ICON,
  DISPLAY_FONT_URL, isPrivateRoute
} from "./site-constants.js";
import { transformHead } from "./seo.js";
import { lastModified, pageForUrl } from "./seo-data.js";
import { buildLlmsFull } from "./llms-full.js";

const DOCS_DIR = fileURLToPath(new URL("..", import.meta.url));

function serveRawMarkdownPlugin() {
  return {
    name: "ace-docs-raw-markdown",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || (req.method !== "GET" && req.method !== "HEAD")) return next();
        if (req.headers["sec-fetch-dest"] === "script") return next();
        const url = new URL(req.url, "http://localhost");
        if (url.search || !url.pathname.endsWith(".md")) return next();

        let decodedPath;
        try {
          decodedPath = decodeURIComponent(url.pathname).replace(/^\/+/, "");
        } catch {
          return next();
        }

        const filePath = path.resolve(DOCS_DIR, decodedPath);
        const docsRoot = path.resolve(DOCS_DIR);
        if (!filePath.startsWith(docsRoot + path.sep)) return next();

        try {
          const info = await stat(filePath);
          if (!info.isFile()) return next();
          const content = await readFile(filePath, "utf8");
          res.statusCode = 200;
          res.setHeader("Content-Type", "text/markdown; charset=utf-8");
          res.end(req.method === "HEAD" ? undefined : content);
        } catch {
          next();
        }
      });
    }
  };
}

export async function emitMarkdownFiles(siteConfig) {
  const pages = siteConfig.pages ?? [];
  await Promise.all(
    pages.map(async (page) => {
      const srcPath = path.join(siteConfig.srcDir, page);
      const destPath = path.join(siteConfig.outDir, page);
      await mkdir(path.dirname(destPath), { recursive: true });
      await copyFile(srcPath, destPath);
    })
  );
}

export async function emitLlmsFull(siteConfig) {
  const text = await buildLlmsFull(siteConfig.srcDir, siteConfig.pages ?? []);
  await writeFile(path.join(siteConfig.outDir, "llms-full.txt"), text, "utf8");
}

export default defineConfig({
  title: "The Ace Base Documentation",
  titleTemplate: ":title | The Ace Base",
  description: "Clear guides to The Ace Base, its projects, and the tools behind them.",
  lang: LANGUAGE,
  cleanUrls: true,
  lastUpdated: false,
  sitemap: {
    hostname: SITE,
    // The /admin panel is private, so it stays out of the public sitemap. Each URL carries
    // the page's last-commit date so a crawler can see what changed since its last visit.
    transformItems: (items) => items
      .filter((item) => !isPrivateRoute(item.url))
      .map((item) => {
        const page = pageForUrl(item.url);
        const modified = page ? lastModified(page) : null;
        return modified ? { ...item, lastmod: modified } : item;
      })
  },
  markdown: {
    math: true,
    // Collect each page's headings into page data, so the "On this page" rail
    // and the reading-progress pill can name and list the page's sections.
    headers: true
  },
  vite: {
    server: {
      allowedHosts: true
    },
    plugins: [serveRawMarkdownPlugin(), tailwindcss()],
    // Rare UI ships .tsx written for the automatic JSX runtime.
    esbuild: { jsx: "automatic" }
  },
  buildEnd: async (siteConfig) => {
    await emitMarkdownFiles(siteConfig);
    await emitLlmsFull(siteConfig);
  },
  head: [
    ["link", { rel: "preconnect", href: "https://fonts.googleapis.com" }],
    ["meta", { name: "msvalidate.01", content: "731E9CA64F96E9410C2A9254A25C3F99" }],
    ["link", { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" }],
    ["link", { rel: "preload", href: "/fonts/AceSans-Regular.woff2?v=2", as: "font", type: "font/woff2", crossorigin: "" }],
    ["link", { rel: "stylesheet", href: DISPLAY_FONT_URL }],
    ["link", { rel: "icon", href: SITE_ICON }],
    ["meta", { property: "og:site_name", content: "The Ace Base Documentation" }],
    ["meta", { property: "og:image", content: SITE_ICON }],
    ["meta", { name: "twitter:card", content: "summary" }],
    ["meta", { name: "twitter:image", content: SITE_ICON }]
  ],
  transformHead,
  themeConfig: {
    logo: SITE_ICON,
    nav: [
      { text: "Home", link: DOCS_PATHS.home },
      { text: "About", link: DOCS_PATHS.about },
      { text: "Projects", link: DOCS_PATHS.projects },
      { text: "Intridium Dock", link: AERO_DOCK_URL, target: "_blank", rel: "noreferrer" }
    ],
    sidebar: [
      {
        text: "Introduction",
        items: [
          { text: "About The Ace Base", link: DOCS_PATHS.about },
          { text: "Projects Overview", link: DOCS_PATHS.projects },
              { text: "Tools for AI assistants", link: "/for-ai-tools" }
        ]
      },
      {
        text: "Ace ID",
        items: [
          { text: "Overview", link: DOCS_PATHS.aceId },
          { text: "Clerk and custom OIDC providers", link: "/projects/ace-id-clerk" }
        ]
      },
      { text: "AIDC", link: DOCS_PATHS.aidc },
      {
        text: "Ace ID SDK",
        items: [
          { text: "Overview", docFooterText: "Ace ID SDK Overview", link: DOCS_PATHS.aceIdSdk },
          { text: "React", docFooterText: "Ace ID SDK — React", link: DOCS_PATHS.aceIdSdkReact },
          { text: "Server / SSR", docFooterText: "Ace ID SDK — Server / SSR", link: DOCS_PATHS.aceIdSdkServer },
          { text: "Android", docFooterText: "Ace ID SDK — Android", link: DOCS_PATHS.aceIdSdkAndroid },
          { text: "iOS", docFooterText: "Ace ID SDK — iOS", link: DOCS_PATHS.aceIdSdkIos },
          { text: "Python", docFooterText: "Ace ID SDK — Python", link: DOCS_PATHS.aceIdSdkPython },
          { text: "Go", docFooterText: "Ace ID SDK — Go", link: DOCS_PATHS.aceIdSdkGo },
          { text: "Rust", docFooterText: "Ace ID SDK — Rust", link: DOCS_PATHS.aceIdSdkRust },
          { text: "Errors", docFooterText: "Ace ID SDK — Errors", link: DOCS_PATHS.aceIdSdkErrors },
          { text: "Migration", docFooterText: "Ace ID SDK — Migration", link: DOCS_PATHS.aceIdSdkMigration },
          { text: "Examples", docFooterText: "Ace ID SDK — Examples", link: DOCS_PATHS.aceIdSdkExamples }
        ]
      },
      {
        text: "Ace ID CLI",
        items: [
          { text: "Overview", docFooterText: "Ace ID CLI", link: DOCS_PATHS.aidCli },
          { text: "Command reference", docFooterText: "Ace ID CLI — Command reference", link: DOCS_PATHS.aidCliCommands }
        ]
      }
    ],
    search: { provider: "local" },
    outline: { level: [2, 3], label: "On this page" },
    socialLinks: [
      { icon: { svg: BLUESKY_ICON }, link: BLUESKY, ariaLabel: "Bluesky: @ace-base.cc" },
      { icon: { svg: INSTAGRAM_ICON }, link: "https://www.instagram.com/tab.gl/", ariaLabel: "Instagram: @tab.gl" },
      { icon: { svg: EMAIL_ICON }, link: "mailto:hello@ace-base.cc", ariaLabel: "Email: hello@ace-base.cc" }
    ],
    footer: {
      message: "Technical documentation by The Ace Base.",
      copyright: "Copyright © 2025-present The Ace Base"
    }
  }
});

