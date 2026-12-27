// docs/.vitepress/config.js
import { copyFile, mkdir, readFile as readFile2, stat, writeFile } from "node:fs/promises";
import path3 from "node:path";
import { fileURLToPath as fileURLToPath2 } from "node:url";
import { defineConfig } from "file:///scratch/work/ace-docs/node_modules/vitepress/dist/node/index.js";
import tailwindcss from "file:///scratch/work/ace-docs/node_modules/@tailwindcss/vite/dist/index.mjs";

// docs/.vitepress/social-icons.js
var BLUESKY_ICON = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="currentColor" d="M5.202 2.857C7.954 4.922 10.913 9.11 12 11.358c1.087-2.247 4.046-6.436 6.798-8.501C20.783 1.366 24 .213 24 3.883c0 .732-.42 6.156-.667 7.037-.856 3.061-3.978 3.842-6.755 3.37 4.854.826 6.089 3.562 3.422 6.299-5.065 5.196-7.28-1.304-7.847-2.97-.104-.305-.152-.448-.153-.327 0-.121-.05.022-.153.327-.568 1.666-2.782 8.166-7.847 2.97-2.667-2.737-1.432-5.473 3.422-6.3-2.777.473-5.899-.308-6.755-3.369C.42 10.04 0 4.615 0 3.883c0-3.67 3.217-2.517 5.202-1.026"/></svg>';
var INSTAGRAM_ICON = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>';
var EMAIL_ICON = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.75"><path d="M10 20H14C17.7712 20 19.6569 20 20.8284 18.8284C22 17.6569 22 15.7712 22 12C22 8.22876 22 6.34315 20.8284 5.17157C19.6569 4 17.7712 4 14 4H10C6.22876 4 4.34315 4 3.17157 5.17157C2 6.34315 2 8.22876 2 12C2 15.7712 2 17.6569 3.17157 18.8284C4.34315 20 6.22876 20 10 20Z"/><path d="M6 8L8.1589 9.79908C9.99553 11.3296 10.9139 12.0949 12 12.0949C13.0861 12.0949 14.0045 11.3296 15.8411 9.79908L18 8"/></g></svg>';

// docs/.vitepress/site-constants.js
var PRODUCTION_SITE = "https://docs.ace-base.cc";
var vercelPreview = process.env.VERCEL_URL && process.env.VERCEL_ENV !== "production" ? `https://${process.env.VERCEL_URL}` : null;
var trimTrailingSlashes = (value) => String(value || "").replace(/\/+$/, "");
var SITE = trimTrailingSlashes(process.env.VITEPRESS_SITE || vercelPreview || PRODUCTION_SITE);
var ORG = trimTrailingSlashes(process.env.VITEPRESS_ORG || "https://ace-base.cc");
var BLUESKY = process.env.VITEPRESS_BLUESKY || "https://bsky.app/profile/ace-base.cc";
var AERO_DOCK_URL = process.env.VITEPRESS_AERO_DOCK_URL || "https://intridium.com/d/tabgl";
var LANGUAGE = "en-US";
var ROBOTS = "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";
var SITE_ICON = `${SITE}/icon.png`;
var DOCS_PATHS = Object.freeze({
  home: "/",
  about: "/about",
  projects: "/projects",
  news: "/news",
  aidc: "/projects/aidc",
  aceId: "/projects/ace-id",
  aceIdSdk: "/projects/ace-id-sdk",
  aceIdSdkReact: "/projects/ace-id-sdk-react",
  aceIdSdkServer: "/projects/ace-id-sdk-server",
  aceIdSdkAndroid: "/projects/ace-id-sdk-android",
  aceIdSdkErrors: "/projects/ace-id-sdk-errors",
  aceIdSdkMigration: "/projects/ace-id-sdk-migration",
  aceIdSdkExamples: "/projects/ace-id-sdk-examples",
  aceIdSdkPython: "/projects/ace-id-sdk-python",
  aceIdSdkGo: "/projects/ace-id-sdk-go",
  aceIdSdkRust: "/projects/ace-id-sdk-rust",
  aceIdSdkDart: "/projects/ace-id-sdk-dart",
  aceIdSdkFlutter: "/projects/ace-id-sdk-flutter",
  aceIdSdkPhp: "/projects/ace-id-sdk-php",
  aceIdSdkIos: "/projects/ace-id-sdk-ios",
  aidCli: "/projects/aid-cli",
  aidCliCommands: "/projects/aid-cli-commands"
});
var PROJECTS = Object.freeze([
  {
    name: "Ace ID",
    url: "https://identity.ace-base.cc/",
    overviewPath: DOCS_PATHS.aceId,
    items: [{ text: "Overview", link: DOCS_PATHS.aceId }]
  },
  {
    name: "AIDC",
    url: "https://console.ace-base.cc/",
    overviewPath: DOCS_PATHS.aidc,
    items: [{ text: "Overview", link: DOCS_PATHS.aidc }]
  },
  {
    name: "Ace ID SDK",
    url: "https://github.com/tab-gl/aid-sdk",
    overviewPath: DOCS_PATHS.aceIdSdk,
    items: [
      { text: "Overview", link: DOCS_PATHS.aceIdSdk },
      { text: "React", link: DOCS_PATHS.aceIdSdkReact },
      { text: "Server / SSR", link: DOCS_PATHS.aceIdSdkServer },
      { text: "Android", link: DOCS_PATHS.aceIdSdkAndroid },
      { text: "iOS", link: DOCS_PATHS.aceIdSdkIos },
      { text: "Python", link: DOCS_PATHS.aceIdSdkPython },
      { text: "Go", link: DOCS_PATHS.aceIdSdkGo },
      { text: "Rust", link: DOCS_PATHS.aceIdSdkRust },
      { text: "Dart", link: DOCS_PATHS.aceIdSdkDart },
      { text: "Flutter", link: DOCS_PATHS.aceIdSdkFlutter },
      { text: "PHP", link: DOCS_PATHS.aceIdSdkPhp },
      { text: "Errors", link: DOCS_PATHS.aceIdSdkErrors },
      { text: "Migration", link: DOCS_PATHS.aceIdSdkMigration },
      { text: "Examples", link: DOCS_PATHS.aceIdSdkExamples }
    ]
  },
  {
    name: "Ace ID CLI",
    url: "https://github.com/tab-gl/aid-cli",
    overviewPath: DOCS_PATHS.aidCli,
    items: [
      { text: "Overview", link: DOCS_PATHS.aidCli },
      { text: "Command reference", link: DOCS_PATHS.aidCliCommands }
    ]
  }
]);
var TYPOGRAPHY_FONT_URL = "https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap";
var DISPLAY_FONT_URL = process.env.VITEPRESS_DISPLAY_FONT_URL || "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap";

// docs/.vitepress/seo-data.js
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
var __vite_injected_original_import_meta_url = "file:///scratch/work/ace-docs/docs/.vitepress/seo-data.js";
var DOCS_DIR = fileURLToPath(new URL("..", __vite_injected_original_import_meta_url));
var REPO_DIR = path.resolve(DOCS_DIR, "..");
function plain(markdown) {
  return markdown.replace(/```[\s\S]*?```/g, " ").replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/`([^`]+)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1").replace(/<[^>]+>/g, " ").replace(/^\s*[-*]\s+/gm, "").replace(/\s+/g, " ").trim();
}
function extractFaq(markdown, { maxAnswer = 600 } = {}) {
  const lines = markdown.split(/\r?\n/);
  const faqStart = lines.findIndex((line) => /^##\s+.*(frequently asked|common questions|faq)/i.test(line));
  if (faqStart === -1) return [];
  const pairs = [];
  let question = null;
  let answer = [];
  const flush = () => {
    if (question && answer.length) {
      const text = plain(answer.join("\n")).slice(0, maxAnswer);
      if (text) pairs.push({ question: plain(question), answer: text });
    }
    question = null;
    answer = [];
  };
  for (const line of lines.slice(faqStart + 1)) {
    if (/^##\s/.test(line)) break;
    const h3 = line.match(/^###\s+(.+)$/);
    if (h3) {
      flush();
      question = h3[1];
    } else if (question) {
      answer.push(line);
    }
  }
  flush();
  return pairs;
}
function readPageSource(page) {
  try {
    return readFileSync(path.join(DOCS_DIR, page), "utf8");
  } catch {
    return "";
  }
}
function lastModified(page) {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cI", "--", path.join("docs", page)], {
      cwd: REPO_DIR,
      stdio: ["ignore", "pipe", "ignore"],
      encoding: "utf8"
    }).trim();
    return out || null;
  } catch {
    return null;
  }
}

// docs/.vitepress/seo.js
function serializeJSONForHTML(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}
function transformHead({ page, title, description }) {
  if (page === "404.md") return [["meta", { name: "robots", content: "noindex,follow" }]];
  if (page.startsWith("admin/")) return [["meta", { name: "robots", content: "noindex,nofollow" }]];
  const cleanPage = page === "index.md" ? "" : page.replace(/\.md$/, "").replace(/\/index$/, "");
  const canonical = cleanPage ? `${SITE}/${cleanPage}` : `${SITE}/`;
  const project = PROJECTS.find(
    (candidate) => candidate.pages?.includes(page) || candidate.overviewPath?.replace(/^\/+|\/+$/g, "") === cleanPage
  );
  const modified = page === "index.md" ? null : lastModified(page);
  const graph = [
    {
      "@type": "Organization",
      "@id": `${SITE}/#organization`,
      name: "The Ace Base",
      url: ORG + "/",
      logo: SITE_ICON,
      sameAs: [BLUESKY]
    },
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      name: "The Ace Base Documentation",
      url: `${SITE}/`,
      publisher: { "@id": `${SITE}/#organization` },
      inLanguage: LANGUAGE
    },
    {
      "@type": "WebPage",
      "@id": `${canonical}#webpage`,
      url: canonical,
      name: title,
      description,
      isPartOf: { "@id": `${SITE}/#website` },
      publisher: { "@id": `${SITE}/#organization` },
      inLanguage: LANGUAGE
    }
  ];
  if (project) {
    graph.push({
      "@type": "SoftwareApplication",
      "@id": `${canonical}#software`,
      name: project.name,
      applicationCategory: "DeveloperApplication",
      url: project.url,
      documentation: canonical,
      provider: { "@id": `${SITE}/#organization` }
    });
  }
  if (page !== "index.md") {
    graph.push({
      "@type": "TechArticle",
      "@id": `${canonical}#article`,
      headline: title,
      description,
      url: canonical,
      author: { "@type": "Person", name: "Yash Gupta", alternateName: "Ace Yash", url: "https://github.com/aceyash-dev" },
      publisher: { "@id": `${SITE}/#organization` },
      mainEntityOfPage: { "@id": `${canonical}#webpage` },
      inLanguage: LANGUAGE,
      ...modified ? { dateModified: modified } : {}
    });
  }
  const faq = extractFaq(readPageSource(page));
  if (faq.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${canonical}#faq`,
      url: canonical,
      inLanguage: LANGUAGE,
      mainEntity: faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer }
      }))
    });
  }
  const breadcrumbs = [{ "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` }];
  if (cleanPage) {
    cleanPage.split("/").forEach((part, index, parts) => {
      breadcrumbs.push({
        "@type": "ListItem",
        position: index + 2,
        name: part.replace(/-/g, " ").replace(/\b\w/g, (character) => character.toUpperCase()),
        item: `${SITE}/${parts.slice(0, index + 1).join("/")}`
      });
    });
  }
  graph.push({ "@type": "BreadcrumbList", "@id": `${canonical}#breadcrumb`, itemListElement: breadcrumbs });
  return [
    ["link", { rel: "canonical", href: canonical }],
    ["link", { rel: "alternate", type: "text/markdown", href: `${SITE}/${page}` }],
    ["meta", { name: "robots", content: ROBOTS }],
    ["meta", { property: "og:title", content: title }],
    ["meta", { property: "og:description", content: description }],
    ["meta", { property: "og:url", content: canonical }],
    ["meta", { property: "og:type", content: page === "index.md" ? "website" : "article" }],
    ["meta", { name: "twitter:title", content: title }],
    ["meta", { name: "twitter:description", content: description }],
    ["script", { type: "application/ld+json" }, serializeJSONForHTML({ "@context": "https://schema.org", "@graph": graph })]
  ];
}

// docs/.vitepress/llms-full.js
import { readFile } from "node:fs/promises";
import path2 from "node:path";
var EXCLUDED = /* @__PURE__ */ new Set(["404.md"]);
var PRIVATE_PREFIXES = ["admin/"];
function isPublicPage(page) {
  return !EXCLUDED.has(page) && !PRIVATE_PREFIXES.some((prefix) => page.startsWith(prefix));
}
function stripFrontmatter(source) {
  return source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "").trim();
}
function pageTitle(source, fallback) {
  const fm = source.match(/^---\r?\n[\s\S]*?^title:\s*"?([^"\r\n]+?)"?\s*$/m);
  if (fm) return fm[1];
  const h1 = source.match(/^#\s+(.+)$/m);
  return h1 ? h1[1].trim() : fallback;
}
async function buildLlmsFull(srcDir, pages) {
  const sections = [];
  for (const page of pages.filter(isPublicPage)) {
    const source = await readFile(path2.join(srcDir, page), "utf8");
    const clean = page === "index.md" ? "" : page.replace(/\.md$/, "").replace(/\/index$/, "");
    const url = clean ? `${SITE}/${clean}` : `${SITE}/`;
    const title = pageTitle(source, clean || "Home");
    sections.push(`## ${title}

Source: ${url}

${stripFrontmatter(source)}`);
  }
  return [
    "# The Ace Base Documentation (full text)",
    "",
    `> Complete Markdown of ${SITE}. For a short index see ${SITE}/llms.txt.`,
    "",
    sections.join("\n\n---\n\n"),
    ""
  ].join("\n");
}

// docs/.vitepress/config.js
var __vite_injected_original_import_meta_url2 = "file:///scratch/work/ace-docs/docs/.vitepress/config.js";
var DOCS_DIR2 = fileURLToPath2(new URL("..", __vite_injected_original_import_meta_url2));
function serveRawMarkdownPlugin() {
  return {
    name: "ace-docs-raw-markdown",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || req.method !== "GET" && req.method !== "HEAD") return next();
        if (req.headers["sec-fetch-dest"] === "script") return next();
        const url = new URL(req.url, "http://localhost");
        if (url.search || !url.pathname.endsWith(".md")) return next();
        let decodedPath;
        try {
          decodedPath = decodeURIComponent(url.pathname).replace(/^\/+/, "");
        } catch {
          return next();
        }
        const filePath = path3.resolve(DOCS_DIR2, decodedPath);
        const docsRoot = path3.resolve(DOCS_DIR2);
        if (!filePath.startsWith(docsRoot + path3.sep)) return next();
        try {
          const info = await stat(filePath);
          if (!info.isFile()) return next();
          const content = await readFile2(filePath, "utf8");
          res.statusCode = 200;
          res.setHeader("Content-Type", "text/markdown; charset=utf-8");
          res.end(req.method === "HEAD" ? void 0 : content);
        } catch {
          next();
        }
      });
    }
  };
}
async function emitMarkdownFiles(siteConfig) {
  const pages = siteConfig.pages ?? [];
  await Promise.all(
    pages.map(async (page) => {
      const srcPath = path3.join(siteConfig.srcDir, page);
      const destPath = path3.join(siteConfig.outDir, page);
      await mkdir(path3.dirname(destPath), { recursive: true });
      await copyFile(srcPath, destPath);
    })
  );
}
async function emitLlmsFull(siteConfig) {
  const text = await buildLlmsFull(siteConfig.srcDir, siteConfig.pages ?? []);
  await writeFile(path3.join(siteConfig.outDir, "llms-full.txt"), text, "utf8");
}
var config_default = defineConfig({
  title: "The Ace Base Documentation",
  titleTemplate: ":title | The Ace Base",
  description: "Clear guides to The Ace Base, its projects, and the tools behind them.",
  lang: LANGUAGE,
  cleanUrls: true,
  lastUpdated: false,
  sitemap: {
    hostname: SITE,
    // The /admin panel is private, so it stays out of the public sitemap.
    transformItems: (items) => items.filter((item) => !new URL(item.url).pathname.startsWith("/admin"))
  },
  markdown: {
    math: true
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
    ["link", { rel: "stylesheet", href: TYPOGRAPHY_FONT_URL }],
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
      { text: "News", link: DOCS_PATHS.news },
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
          { text: "News", link: DOCS_PATHS.news },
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
          { text: "React", docFooterText: "Ace ID SDK \u2014 React", link: DOCS_PATHS.aceIdSdkReact },
          { text: "Server / SSR", docFooterText: "Ace ID SDK \u2014 Server / SSR", link: DOCS_PATHS.aceIdSdkServer },
          { text: "Android", docFooterText: "Ace ID SDK \u2014 Android", link: DOCS_PATHS.aceIdSdkAndroid },
          { text: "iOS", docFooterText: "Ace ID SDK \u2014 iOS", link: DOCS_PATHS.aceIdSdkIos },
          { text: "Python", docFooterText: "Ace ID SDK \u2014 Python", link: DOCS_PATHS.aceIdSdkPython },
          { text: "Go", docFooterText: "Ace ID SDK \u2014 Go", link: DOCS_PATHS.aceIdSdkGo },
          { text: "Rust", docFooterText: "Ace ID SDK \u2014 Rust", link: DOCS_PATHS.aceIdSdkRust },
          { text: "Errors", docFooterText: "Ace ID SDK \u2014 Errors", link: DOCS_PATHS.aceIdSdkErrors },
          { text: "Migration", docFooterText: "Ace ID SDK \u2014 Migration", link: DOCS_PATHS.aceIdSdkMigration },
          { text: "Examples", docFooterText: "Ace ID SDK \u2014 Examples", link: DOCS_PATHS.aceIdSdkExamples }
        ]
      },
      {
        text: "Ace ID CLI",
        items: [
          { text: "Overview", docFooterText: "Ace ID CLI", link: DOCS_PATHS.aidCli },
          { text: "Command reference", docFooterText: "Ace ID CLI \u2014 Command reference", link: DOCS_PATHS.aidCliCommands }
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
      copyright: "Copyright \xA9 2025-present The Ace Base"
    }
  }
});
export {
  config_default as default,
  emitLlmsFull,
  emitMarkdownFiles
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiZG9jcy8udml0ZXByZXNzL2NvbmZpZy5qcyIsICJkb2NzLy52aXRlcHJlc3Mvc29jaWFsLWljb25zLmpzIiwgImRvY3MvLnZpdGVwcmVzcy9zaXRlLWNvbnN0YW50cy5qcyIsICJkb2NzLy52aXRlcHJlc3Mvc2VvLWRhdGEuanMiLCAiZG9jcy8udml0ZXByZXNzL3Nlby5qcyIsICJkb2NzLy52aXRlcHJlc3MvbGxtcy1mdWxsLmpzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiL3NjcmF0Y2gvd29yay9hY2UtZG9jcy9kb2NzLy52aXRlcHJlc3NcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIi9zY3JhdGNoL3dvcmsvYWNlLWRvY3MvZG9jcy8udml0ZXByZXNzL2NvbmZpZy5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vc2NyYXRjaC93b3JrL2FjZS1kb2NzL2RvY3MvLnZpdGVwcmVzcy9jb25maWcuanNcIjtpbXBvcnQgeyBjb3B5RmlsZSwgbWtkaXIsIHJlYWRGaWxlLCBzdGF0LCB3cml0ZUZpbGUgfSBmcm9tIFwibm9kZTpmcy9wcm9taXNlc1wiO1xuaW1wb3J0IHBhdGggZnJvbSBcIm5vZGU6cGF0aFwiO1xuaW1wb3J0IHsgZmlsZVVSTFRvUGF0aCB9IGZyb20gXCJub2RlOnVybFwiO1xuaW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSBcInZpdGVwcmVzc1wiO1xuaW1wb3J0IHRhaWx3aW5kY3NzIGZyb20gXCJAdGFpbHdpbmRjc3Mvdml0ZVwiO1xuaW1wb3J0IHsgQkxVRVNLWV9JQ09OLCBJTlNUQUdSQU1fSUNPTiwgRU1BSUxfSUNPTiB9IGZyb20gXCIuL3NvY2lhbC1pY29ucy5qc1wiO1xuaW1wb3J0IHtcbiAgQUVST19ET0NLX1VSTCwgQkxVRVNLWSwgRE9DU19QQVRIUywgTEFOR1VBR0UsIFNJVEUsIFNJVEVfSUNPTixcbiAgVFlQT0dSQVBIWV9GT05UX1VSTCwgRElTUExBWV9GT05UX1VSTFxufSBmcm9tIFwiLi9zaXRlLWNvbnN0YW50cy5qc1wiO1xuaW1wb3J0IHsgdHJhbnNmb3JtSGVhZCB9IGZyb20gXCIuL3Nlby5qc1wiO1xuaW1wb3J0IHsgYnVpbGRMbG1zRnVsbCB9IGZyb20gXCIuL2xsbXMtZnVsbC5qc1wiO1xuXG5jb25zdCBET0NTX0RJUiA9IGZpbGVVUkxUb1BhdGgobmV3IFVSTChcIi4uXCIsIGltcG9ydC5tZXRhLnVybCkpO1xuXG5mdW5jdGlvbiBzZXJ2ZVJhd01hcmtkb3duUGx1Z2luKCkge1xuICByZXR1cm4ge1xuICAgIG5hbWU6IFwiYWNlLWRvY3MtcmF3LW1hcmtkb3duXCIsXG4gICAgY29uZmlndXJlU2VydmVyKHNlcnZlcikge1xuICAgICAgc2VydmVyLm1pZGRsZXdhcmVzLnVzZShhc3luYyAocmVxLCByZXMsIG5leHQpID0+IHtcbiAgICAgICAgaWYgKCFyZXEudXJsIHx8IChyZXEubWV0aG9kICE9PSBcIkdFVFwiICYmIHJlcS5tZXRob2QgIT09IFwiSEVBRFwiKSkgcmV0dXJuIG5leHQoKTtcbiAgICAgICAgaWYgKHJlcS5oZWFkZXJzW1wic2VjLWZldGNoLWRlc3RcIl0gPT09IFwic2NyaXB0XCIpIHJldHVybiBuZXh0KCk7XG4gICAgICAgIGNvbnN0IHVybCA9IG5ldyBVUkwocmVxLnVybCwgXCJodHRwOi8vbG9jYWxob3N0XCIpO1xuICAgICAgICBpZiAodXJsLnNlYXJjaCB8fCAhdXJsLnBhdGhuYW1lLmVuZHNXaXRoKFwiLm1kXCIpKSByZXR1cm4gbmV4dCgpO1xuXG4gICAgICAgIGxldCBkZWNvZGVkUGF0aDtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICBkZWNvZGVkUGF0aCA9IGRlY29kZVVSSUNvbXBvbmVudCh1cmwucGF0aG5hbWUpLnJlcGxhY2UoL15cXC8rLywgXCJcIik7XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIHJldHVybiBuZXh0KCk7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBmaWxlUGF0aCA9IHBhdGgucmVzb2x2ZShET0NTX0RJUiwgZGVjb2RlZFBhdGgpO1xuICAgICAgICBjb25zdCBkb2NzUm9vdCA9IHBhdGgucmVzb2x2ZShET0NTX0RJUik7XG4gICAgICAgIGlmICghZmlsZVBhdGguc3RhcnRzV2l0aChkb2NzUm9vdCArIHBhdGguc2VwKSkgcmV0dXJuIG5leHQoKTtcblxuICAgICAgICB0cnkge1xuICAgICAgICAgIGNvbnN0IGluZm8gPSBhd2FpdCBzdGF0KGZpbGVQYXRoKTtcbiAgICAgICAgICBpZiAoIWluZm8uaXNGaWxlKCkpIHJldHVybiBuZXh0KCk7XG4gICAgICAgICAgY29uc3QgY29udGVudCA9IGF3YWl0IHJlYWRGaWxlKGZpbGVQYXRoLCBcInV0ZjhcIik7XG4gICAgICAgICAgcmVzLnN0YXR1c0NvZGUgPSAyMDA7XG4gICAgICAgICAgcmVzLnNldEhlYWRlcihcIkNvbnRlbnQtVHlwZVwiLCBcInRleHQvbWFya2Rvd247IGNoYXJzZXQ9dXRmLThcIik7XG4gICAgICAgICAgcmVzLmVuZChyZXEubWV0aG9kID09PSBcIkhFQURcIiA/IHVuZGVmaW5lZCA6IGNvbnRlbnQpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICBuZXh0KCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGVtaXRNYXJrZG93bkZpbGVzKHNpdGVDb25maWcpIHtcbiAgY29uc3QgcGFnZXMgPSBzaXRlQ29uZmlnLnBhZ2VzID8/IFtdO1xuICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICBwYWdlcy5tYXAoYXN5bmMgKHBhZ2UpID0+IHtcbiAgICAgIGNvbnN0IHNyY1BhdGggPSBwYXRoLmpvaW4oc2l0ZUNvbmZpZy5zcmNEaXIsIHBhZ2UpO1xuICAgICAgY29uc3QgZGVzdFBhdGggPSBwYXRoLmpvaW4oc2l0ZUNvbmZpZy5vdXREaXIsIHBhZ2UpO1xuICAgICAgYXdhaXQgbWtkaXIocGF0aC5kaXJuYW1lKGRlc3RQYXRoKSwgeyByZWN1cnNpdmU6IHRydWUgfSk7XG4gICAgICBhd2FpdCBjb3B5RmlsZShzcmNQYXRoLCBkZXN0UGF0aCk7XG4gICAgfSlcbiAgKTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGVtaXRMbG1zRnVsbChzaXRlQ29uZmlnKSB7XG4gIGNvbnN0IHRleHQgPSBhd2FpdCBidWlsZExsbXNGdWxsKHNpdGVDb25maWcuc3JjRGlyLCBzaXRlQ29uZmlnLnBhZ2VzID8/IFtdKTtcbiAgYXdhaXQgd3JpdGVGaWxlKHBhdGguam9pbihzaXRlQ29uZmlnLm91dERpciwgXCJsbG1zLWZ1bGwudHh0XCIpLCB0ZXh0LCBcInV0ZjhcIik7XG59XG5cbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZyh7XG4gIHRpdGxlOiBcIlRoZSBBY2UgQmFzZSBEb2N1bWVudGF0aW9uXCIsXG4gIHRpdGxlVGVtcGxhdGU6IFwiOnRpdGxlIHwgVGhlIEFjZSBCYXNlXCIsXG4gIGRlc2NyaXB0aW9uOiBcIkNsZWFyIGd1aWRlcyB0byBUaGUgQWNlIEJhc2UsIGl0cyBwcm9qZWN0cywgYW5kIHRoZSB0b29scyBiZWhpbmQgdGhlbS5cIixcbiAgbGFuZzogTEFOR1VBR0UsXG4gIGNsZWFuVXJsczogdHJ1ZSxcbiAgbGFzdFVwZGF0ZWQ6IGZhbHNlLFxuICBzaXRlbWFwOiB7XG4gICAgaG9zdG5hbWU6IFNJVEUsXG4gICAgLy8gVGhlIC9hZG1pbiBwYW5lbCBpcyBwcml2YXRlLCBzbyBpdCBzdGF5cyBvdXQgb2YgdGhlIHB1YmxpYyBzaXRlbWFwLlxuICAgIHRyYW5zZm9ybUl0ZW1zOiAoaXRlbXMpID0+IGl0ZW1zLmZpbHRlcigoaXRlbSkgPT4gIW5ldyBVUkwoaXRlbS51cmwpLnBhdGhuYW1lLnN0YXJ0c1dpdGgoXCIvYWRtaW5cIikpXG4gIH0sXG4gIG1hcmtkb3duOiB7XG4gICAgbWF0aDogdHJ1ZVxuICB9LFxuICB2aXRlOiB7XG4gICAgc2VydmVyOiB7XG4gICAgICBhbGxvd2VkSG9zdHM6IHRydWVcbiAgICB9LFxuICAgIHBsdWdpbnM6IFtzZXJ2ZVJhd01hcmtkb3duUGx1Z2luKCksIHRhaWx3aW5kY3NzKCldLFxuICAgIC8vIFJhcmUgVUkgc2hpcHMgLnRzeCB3cml0dGVuIGZvciB0aGUgYXV0b21hdGljIEpTWCBydW50aW1lLlxuICAgIGVzYnVpbGQ6IHsganN4OiBcImF1dG9tYXRpY1wiIH1cbiAgfSxcbiAgYnVpbGRFbmQ6IGFzeW5jIChzaXRlQ29uZmlnKSA9PiB7XG4gICAgYXdhaXQgZW1pdE1hcmtkb3duRmlsZXMoc2l0ZUNvbmZpZyk7XG4gICAgYXdhaXQgZW1pdExsbXNGdWxsKHNpdGVDb25maWcpO1xuICB9LFxuICBoZWFkOiBbXG4gICAgW1wibGlua1wiLCB7IHJlbDogXCJwcmVjb25uZWN0XCIsIGhyZWY6IFwiaHR0cHM6Ly9mb250cy5nb29nbGVhcGlzLmNvbVwiIH1dLFxuICAgIFtcIm1ldGFcIiwgeyBuYW1lOiBcIm1zdmFsaWRhdGUuMDFcIiwgY29udGVudDogXCI3MzFFOUNBNjRGOTZFOTQxMEMyQTkyNTRBMjVDM0Y5OVwiIH1dLFxuICAgIFtcImxpbmtcIiwgeyByZWw6IFwicHJlY29ubmVjdFwiLCBocmVmOiBcImh0dHBzOi8vZm9udHMuZ3N0YXRpYy5jb21cIiwgY3Jvc3NvcmlnaW46IFwiXCIgfV0sXG4gICAgW1wibGlua1wiLCB7IHJlbDogXCJzdHlsZXNoZWV0XCIsIGhyZWY6IFRZUE9HUkFQSFlfRk9OVF9VUkwgfV0sXG4gICAgW1wibGlua1wiLCB7IHJlbDogXCJzdHlsZXNoZWV0XCIsIGhyZWY6IERJU1BMQVlfRk9OVF9VUkwgfV0sXG4gICAgW1wibGlua1wiLCB7IHJlbDogXCJpY29uXCIsIGhyZWY6IFNJVEVfSUNPTiB9XSxcbiAgICBbXCJtZXRhXCIsIHsgcHJvcGVydHk6IFwib2c6c2l0ZV9uYW1lXCIsIGNvbnRlbnQ6IFwiVGhlIEFjZSBCYXNlIERvY3VtZW50YXRpb25cIiB9XSxcbiAgICBbXCJtZXRhXCIsIHsgcHJvcGVydHk6IFwib2c6aW1hZ2VcIiwgY29udGVudDogU0lURV9JQ09OIH1dLFxuICAgIFtcIm1ldGFcIiwgeyBuYW1lOiBcInR3aXR0ZXI6Y2FyZFwiLCBjb250ZW50OiBcInN1bW1hcnlcIiB9XSxcbiAgICBbXCJtZXRhXCIsIHsgbmFtZTogXCJ0d2l0dGVyOmltYWdlXCIsIGNvbnRlbnQ6IFNJVEVfSUNPTiB9XVxuICBdLFxuICB0cmFuc2Zvcm1IZWFkLFxuICB0aGVtZUNvbmZpZzoge1xuICAgIGxvZ286IFNJVEVfSUNPTixcbiAgICBuYXY6IFtcbiAgICAgIHsgdGV4dDogXCJIb21lXCIsIGxpbms6IERPQ1NfUEFUSFMuaG9tZSB9LFxuICAgICAgeyB0ZXh0OiBcIk5ld3NcIiwgbGluazogRE9DU19QQVRIUy5uZXdzIH0sXG4gICAgICB7IHRleHQ6IFwiQWJvdXRcIiwgbGluazogRE9DU19QQVRIUy5hYm91dCB9LFxuICAgICAgeyB0ZXh0OiBcIlByb2plY3RzXCIsIGxpbms6IERPQ1NfUEFUSFMucHJvamVjdHMgfSxcbiAgICAgIHsgdGV4dDogXCJJbnRyaWRpdW0gRG9ja1wiLCBsaW5rOiBBRVJPX0RPQ0tfVVJMLCB0YXJnZXQ6IFwiX2JsYW5rXCIsIHJlbDogXCJub3JlZmVycmVyXCIgfVxuICAgIF0sXG4gICAgc2lkZWJhcjogW1xuICAgICAge1xuICAgICAgICB0ZXh0OiBcIkludHJvZHVjdGlvblwiLFxuICAgICAgICBpdGVtczogW1xuICAgICAgICAgIHsgdGV4dDogXCJBYm91dCBUaGUgQWNlIEJhc2VcIiwgbGluazogRE9DU19QQVRIUy5hYm91dCB9LFxuICAgICAgICAgIHsgdGV4dDogXCJQcm9qZWN0cyBPdmVydmlld1wiLCBsaW5rOiBET0NTX1BBVEhTLnByb2plY3RzIH0sXG4gICAgICAgICAgeyB0ZXh0OiBcIk5ld3NcIiwgbGluazogRE9DU19QQVRIUy5uZXdzIH0sXG4gICAgICAgICAgeyB0ZXh0OiBcIlRvb2xzIGZvciBBSSBhc3Npc3RhbnRzXCIsIGxpbms6IFwiL2Zvci1haS10b29sc1wiIH1cbiAgICAgICAgXVxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogXCJBY2UgSURcIixcbiAgICAgICAgaXRlbXM6IFtcbiAgICAgICAgICB7IHRleHQ6IFwiT3ZlcnZpZXdcIiwgbGluazogRE9DU19QQVRIUy5hY2VJZCB9LFxuICAgICAgICAgIHsgdGV4dDogXCJDbGVyayBhbmQgY3VzdG9tIE9JREMgcHJvdmlkZXJzXCIsIGxpbms6IFwiL3Byb2plY3RzL2FjZS1pZC1jbGVya1wiIH1cbiAgICAgICAgXVxuICAgICAgfSxcbiAgICAgIHsgdGV4dDogXCJBSURDXCIsIGxpbms6IERPQ1NfUEFUSFMuYWlkYyB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiBcIkFjZSBJRCBTREtcIixcbiAgICAgICAgaXRlbXM6IFtcbiAgICAgICAgICB7IHRleHQ6IFwiT3ZlcnZpZXdcIiwgZG9jRm9vdGVyVGV4dDogXCJBY2UgSUQgU0RLIE92ZXJ2aWV3XCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGsgfSxcbiAgICAgICAgICB7IHRleHQ6IFwiUmVhY3RcIiwgZG9jRm9vdGVyVGV4dDogXCJBY2UgSUQgU0RLIFx1MjAxNCBSZWFjdFwiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrUmVhY3QgfSxcbiAgICAgICAgICB7IHRleHQ6IFwiU2VydmVyIC8gU1NSXCIsIGRvY0Zvb3RlclRleHQ6IFwiQWNlIElEIFNESyBcdTIwMTQgU2VydmVyIC8gU1NSXCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtTZXJ2ZXIgfSxcbiAgICAgICAgICB7IHRleHQ6IFwiQW5kcm9pZFwiLCBkb2NGb290ZXJUZXh0OiBcIkFjZSBJRCBTREsgXHUyMDE0IEFuZHJvaWRcIiwgbGluazogRE9DU19QQVRIUy5hY2VJZFNka0FuZHJvaWQgfSxcbiAgICAgICAgICB7IHRleHQ6IFwiaU9TXCIsIGRvY0Zvb3RlclRleHQ6IFwiQWNlIElEIFNESyBcdTIwMTQgaU9TXCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtJb3MgfSxcbiAgICAgICAgICB7IHRleHQ6IFwiUHl0aG9uXCIsIGRvY0Zvb3RlclRleHQ6IFwiQWNlIElEIFNESyBcdTIwMTQgUHl0aG9uXCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtQeXRob24gfSxcbiAgICAgICAgICB7IHRleHQ6IFwiR29cIiwgZG9jRm9vdGVyVGV4dDogXCJBY2UgSUQgU0RLIFx1MjAxNCBHb1wiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrR28gfSxcbiAgICAgICAgICB7IHRleHQ6IFwiUnVzdFwiLCBkb2NGb290ZXJUZXh0OiBcIkFjZSBJRCBTREsgXHUyMDE0IFJ1c3RcIiwgbGluazogRE9DU19QQVRIUy5hY2VJZFNka1J1c3QgfSxcbiAgICAgICAgICB7IHRleHQ6IFwiRXJyb3JzXCIsIGRvY0Zvb3RlclRleHQ6IFwiQWNlIElEIFNESyBcdTIwMTQgRXJyb3JzXCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtFcnJvcnMgfSxcbiAgICAgICAgICB7IHRleHQ6IFwiTWlncmF0aW9uXCIsIGRvY0Zvb3RlclRleHQ6IFwiQWNlIElEIFNESyBcdTIwMTQgTWlncmF0aW9uXCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtNaWdyYXRpb24gfSxcbiAgICAgICAgICB7IHRleHQ6IFwiRXhhbXBsZXNcIiwgZG9jRm9vdGVyVGV4dDogXCJBY2UgSUQgU0RLIFx1MjAxNCBFeGFtcGxlc1wiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrRXhhbXBsZXMgfVxuICAgICAgICBdXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiBcIkFjZSBJRCBDTElcIixcbiAgICAgICAgaXRlbXM6IFtcbiAgICAgICAgICB7IHRleHQ6IFwiT3ZlcnZpZXdcIiwgZG9jRm9vdGVyVGV4dDogXCJBY2UgSUQgQ0xJXCIsIGxpbms6IERPQ1NfUEFUSFMuYWlkQ2xpIH0sXG4gICAgICAgICAgeyB0ZXh0OiBcIkNvbW1hbmQgcmVmZXJlbmNlXCIsIGRvY0Zvb3RlclRleHQ6IFwiQWNlIElEIENMSSBcdTIwMTQgQ29tbWFuZCByZWZlcmVuY2VcIiwgbGluazogRE9DU19QQVRIUy5haWRDbGlDb21tYW5kcyB9XG4gICAgICAgIF1cbiAgICAgIH1cbiAgICBdLFxuICAgIHNlYXJjaDogeyBwcm92aWRlcjogXCJsb2NhbFwiIH0sXG4gICAgb3V0bGluZTogeyBsZXZlbDogWzIsIDNdLCBsYWJlbDogXCJPbiB0aGlzIHBhZ2VcIiB9LFxuICAgIHNvY2lhbExpbmtzOiBbXG4gICAgICB7IGljb246IHsgc3ZnOiBCTFVFU0tZX0lDT04gfSwgbGluazogQkxVRVNLWSwgYXJpYUxhYmVsOiBcIkJsdWVza3k6IEBhY2UtYmFzZS5jY1wiIH0sXG4gICAgICB7IGljb246IHsgc3ZnOiBJTlNUQUdSQU1fSUNPTiB9LCBsaW5rOiBcImh0dHBzOi8vd3d3Lmluc3RhZ3JhbS5jb20vdGFiLmdsL1wiLCBhcmlhTGFiZWw6IFwiSW5zdGFncmFtOiBAdGFiLmdsXCIgfSxcbiAgICAgIHsgaWNvbjogeyBzdmc6IEVNQUlMX0lDT04gfSwgbGluazogXCJtYWlsdG86aGVsbG9AYWNlLWJhc2UuY2NcIiwgYXJpYUxhYmVsOiBcIkVtYWlsOiBoZWxsb0BhY2UtYmFzZS5jY1wiIH1cbiAgICBdLFxuICAgIGZvb3Rlcjoge1xuICAgICAgbWVzc2FnZTogXCJUZWNobmljYWwgZG9jdW1lbnRhdGlvbiBieSBUaGUgQWNlIEJhc2UuXCIsXG4gICAgICBjb3B5cmlnaHQ6IFwiQ29weXJpZ2h0IFx1MDBBOSAyMDI1LXByZXNlbnQgVGhlIEFjZSBCYXNlXCJcbiAgICB9XG4gIH1cbn0pO1xuXG4iLCAiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIi9zY3JhdGNoL3dvcmsvYWNlLWRvY3MvZG9jcy8udml0ZXByZXNzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCIvc2NyYXRjaC93b3JrL2FjZS1kb2NzL2RvY3MvLnZpdGVwcmVzcy9zb2NpYWwtaWNvbnMuanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL3NjcmF0Y2gvd29yay9hY2UtZG9jcy9kb2NzLy52aXRlcHJlc3Mvc29jaWFsLWljb25zLmpzXCI7ZXhwb3J0IGNvbnN0IEJMVUVTS1lfSUNPTiA9ICc8c3ZnIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiB4bWxucz1cImh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnXCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+PHBhdGggZmlsbD1cImN1cnJlbnRDb2xvclwiIGQ9XCJNNS4yMDIgMi44NTdDNy45NTQgNC45MjIgMTAuOTEzIDkuMTEgMTIgMTEuMzU4YzEuMDg3LTIuMjQ3IDQuMDQ2LTYuNDM2IDYuNzk4LTguNTAxQzIwLjc4MyAxLjM2NiAyNCAuMjEzIDI0IDMuODgzYzAgLjczMi0uNDIgNi4xNTYtLjY2NyA3LjAzNy0uODU2IDMuMDYxLTMuOTc4IDMuODQyLTYuNzU1IDMuMzcgNC44NTQuODI2IDYuMDg5IDMuNTYyIDMuNDIyIDYuMjk5LTUuMDY1IDUuMTk2LTcuMjgtMS4zMDQtNy44NDctMi45Ny0uMTA0LS4zMDUtLjE1Mi0uNDQ4LS4xNTMtLjMyNyAwLS4xMjEtLjA1LjAyMi0uMTUzLjMyNy0uNTY4IDEuNjY2LTIuNzgyIDguMTY2LTcuODQ3IDIuOTctMi42NjctMi43MzctMS40MzItNS40NzMgMy40MjItNi4zLTIuNzc3LjQ3My01Ljg5OS0uMzA4LTYuNzU1LTMuMzY5Qy40MiAxMC4wNCAwIDQuNjE1IDAgMy44ODNjMC0zLjY3IDMuMjE3LTIuNTE3IDUuMjAyLTEuMDI2XCIvPjwvc3ZnPic7XG5cbmV4cG9ydCBjb25zdCBJTlNUQUdSQU1fSUNPTiA9ICc8c3ZnIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiB4bWxucz1cImh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnXCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+PHJlY3QgeD1cIjNcIiB5PVwiM1wiIHdpZHRoPVwiMThcIiBoZWlnaHQ9XCIxOFwiIHJ4PVwiNVwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMlwiLz48Y2lyY2xlIGN4PVwiMTJcIiBjeT1cIjEyXCIgcj1cIjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjJcIi8+PGNpcmNsZSBjeD1cIjE3LjVcIiBjeT1cIjYuNVwiIHI9XCIxLjJcIiBmaWxsPVwiY3VycmVudENvbG9yXCIvPjwvc3ZnPic7XG5leHBvcnQgY29uc3QgRU1BSUxfSUNPTiA9ICc8c3ZnIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiB4bWxucz1cImh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnXCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+PGcgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCJjdXJyZW50Q29sb3JcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLXdpZHRoPVwiMS43NVwiPjxwYXRoIGQ9XCJNMTAgMjBIMTRDMTcuNzcxMiAyMCAxOS42NTY5IDIwIDIwLjgyODQgMTguODI4NEMyMiAxNy42NTY5IDIyIDE1Ljc3MTIgMjIgMTJDMjIgOC4yMjg3NiAyMiA2LjM0MzE1IDIwLjgyODQgNS4xNzE1N0MxOS42NTY5IDQgMTcuNzcxMiA0IDE0IDRIMTBDNi4yMjg3NiA0IDQuMzQzMTUgNCAzLjE3MTU3IDUuMTcxNTdDMiA2LjM0MzE1IDIgOC4yMjg3NiAyIDEyQzIgMTUuNzcxMiAyIDE3LjY1NjkgMy4xNzE1NyAxOC44Mjg0QzQuMzQzMTUgMjAgNi4yMjg3NiAyMCAxMCAyMFpcIi8+PHBhdGggZD1cIk02IDhMOC4xNTg5IDkuNzk5MDhDOS45OTU1MyAxMS4zMjk2IDEwLjkxMzkgMTIuMDk0OSAxMiAxMi4wOTQ5QzEzLjA4NjEgMTIuMDk0OSAxNC4wMDQ1IDExLjMyOTYgMTUuODQxMSA5Ljc5OTA4TDE4IDhcIi8+PC9nPjwvc3ZnPic7XG4iLCAiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIi9zY3JhdGNoL3dvcmsvYWNlLWRvY3MvZG9jcy8udml0ZXByZXNzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCIvc2NyYXRjaC93b3JrL2FjZS1kb2NzL2RvY3MvLnZpdGVwcmVzcy9zaXRlLWNvbnN0YW50cy5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vc2NyYXRjaC93b3JrL2FjZS1kb2NzL2RvY3MvLnZpdGVwcmVzcy9zaXRlLWNvbnN0YW50cy5qc1wiO2NvbnN0IFBST0RVQ1RJT05fU0lURSA9IFwiaHR0cHM6Ly9kb2NzLmFjZS1iYXNlLmNjXCI7XG5jb25zdCB2ZXJjZWxQcmV2aWV3ID0gcHJvY2Vzcy5lbnYuVkVSQ0VMX1VSTCAmJiBwcm9jZXNzLmVudi5WRVJDRUxfRU5WICE9PSBcInByb2R1Y3Rpb25cIlxuICA/IGBodHRwczovLyR7cHJvY2Vzcy5lbnYuVkVSQ0VMX1VSTH1gXG4gIDogbnVsbDtcbmNvbnN0IHRyaW1UcmFpbGluZ1NsYXNoZXMgPSAodmFsdWUpID0+IFN0cmluZyh2YWx1ZSB8fCBcIlwiKS5yZXBsYWNlKC9cXC8rJC8sIFwiXCIpO1xuZXhwb3J0IGNvbnN0IFNJVEUgPSB0cmltVHJhaWxpbmdTbGFzaGVzKHByb2Nlc3MuZW52LlZJVEVQUkVTU19TSVRFIHx8IHZlcmNlbFByZXZpZXcgfHwgUFJPRFVDVElPTl9TSVRFKTtcbmV4cG9ydCBjb25zdCBPUkcgPSB0cmltVHJhaWxpbmdTbGFzaGVzKHByb2Nlc3MuZW52LlZJVEVQUkVTU19PUkcgfHwgXCJodHRwczovL2FjZS1iYXNlLmNjXCIpO1xuZXhwb3J0IGNvbnN0IEJMVUVTS1kgPSBwcm9jZXNzLmVudi5WSVRFUFJFU1NfQkxVRVNLWSB8fCBcImh0dHBzOi8vYnNreS5hcHAvcHJvZmlsZS9hY2UtYmFzZS5jY1wiO1xuZXhwb3J0IGNvbnN0IEFFUk9fRE9DS19VUkwgPSBwcm9jZXNzLmVudi5WSVRFUFJFU1NfQUVST19ET0NLX1VSTCB8fCBcImh0dHBzOi8vaW50cmlkaXVtLmNvbS9kL3RhYmdsXCI7XG5leHBvcnQgY29uc3QgTEFOR1VBR0UgPSBcImVuLVVTXCI7XG5leHBvcnQgY29uc3QgUk9CT1RTID0gXCJpbmRleCxmb2xsb3csbWF4LWltYWdlLXByZXZpZXc6bGFyZ2UsbWF4LXNuaXBwZXQ6LTEsbWF4LXZpZGVvLXByZXZpZXc6LTFcIjtcbmV4cG9ydCBjb25zdCBTSVRFX0lDT04gPSBgJHtTSVRFfS9pY29uLnBuZ2A7XG5leHBvcnQgY29uc3QgRE9DU19QQVRIUyA9IE9iamVjdC5mcmVlemUoe1xuICBob21lOiBcIi9cIiwgYWJvdXQ6IFwiL2Fib3V0XCIsIHByb2plY3RzOiBcIi9wcm9qZWN0c1wiLCBuZXdzOiBcIi9uZXdzXCIsXG4gIGFpZGM6IFwiL3Byb2plY3RzL2FpZGNcIixcbiAgYWNlSWQ6IFwiL3Byb2plY3RzL2FjZS1pZFwiLFxuICBhY2VJZFNkazogXCIvcHJvamVjdHMvYWNlLWlkLXNka1wiLFxuICBhY2VJZFNka1JlYWN0OiBcIi9wcm9qZWN0cy9hY2UtaWQtc2RrLXJlYWN0XCIsXG4gIGFjZUlkU2RrU2VydmVyOiBcIi9wcm9qZWN0cy9hY2UtaWQtc2RrLXNlcnZlclwiLFxuICBhY2VJZFNka0FuZHJvaWQ6IFwiL3Byb2plY3RzL2FjZS1pZC1zZGstYW5kcm9pZFwiLFxuICBhY2VJZFNka0Vycm9yczogXCIvcHJvamVjdHMvYWNlLWlkLXNkay1lcnJvcnNcIixcbiAgYWNlSWRTZGtNaWdyYXRpb246IFwiL3Byb2plY3RzL2FjZS1pZC1zZGstbWlncmF0aW9uXCIsXG4gIGFjZUlkU2RrRXhhbXBsZXM6IFwiL3Byb2plY3RzL2FjZS1pZC1zZGstZXhhbXBsZXNcIixcbiAgYWNlSWRTZGtQeXRob246IFwiL3Byb2plY3RzL2FjZS1pZC1zZGstcHl0aG9uXCIsXG4gIGFjZUlkU2RrR286IFwiL3Byb2plY3RzL2FjZS1pZC1zZGstZ29cIixcbiAgYWNlSWRTZGtSdXN0OiBcIi9wcm9qZWN0cy9hY2UtaWQtc2RrLXJ1c3RcIixcbiAgYWNlSWRTZGtEYXJ0OiBcIi9wcm9qZWN0cy9hY2UtaWQtc2RrLWRhcnRcIixcbiAgYWNlSWRTZGtGbHV0dGVyOiBcIi9wcm9qZWN0cy9hY2UtaWQtc2RrLWZsdXR0ZXJcIixcbiAgYWNlSWRTZGtQaHA6IFwiL3Byb2plY3RzL2FjZS1pZC1zZGstcGhwXCIsXG4gIGFjZUlkU2RrSW9zOiBcIi9wcm9qZWN0cy9hY2UtaWQtc2RrLWlvc1wiLFxuICBhaWRDbGk6IFwiL3Byb2plY3RzL2FpZC1jbGlcIixcbiAgYWlkQ2xpQ29tbWFuZHM6IFwiL3Byb2plY3RzL2FpZC1jbGktY29tbWFuZHNcIlxufSk7XG5leHBvcnQgY29uc3QgUFJPSkVDVFMgPSBPYmplY3QuZnJlZXplKFtcbiAge1xuICAgIG5hbWU6IFwiQWNlIElEXCIsIHVybDogXCJodHRwczovL2lkZW50aXR5LmFjZS1iYXNlLmNjL1wiLCBvdmVydmlld1BhdGg6IERPQ1NfUEFUSFMuYWNlSWQsXG4gICAgaXRlbXM6IFt7IHRleHQ6IFwiT3ZlcnZpZXdcIiwgbGluazogRE9DU19QQVRIUy5hY2VJZCB9XVxuICB9LFxuICB7XG4gICAgbmFtZTogXCJBSURDXCIsIHVybDogXCJodHRwczovL2NvbnNvbGUuYWNlLWJhc2UuY2MvXCIsIG92ZXJ2aWV3UGF0aDogRE9DU19QQVRIUy5haWRjLFxuICAgIGl0ZW1zOiBbeyB0ZXh0OiBcIk92ZXJ2aWV3XCIsIGxpbms6IERPQ1NfUEFUSFMuYWlkYyB9XVxuICB9LFxuICB7XG4gICAgbmFtZTogXCJBY2UgSUQgU0RLXCIsIHVybDogXCJodHRwczovL2dpdGh1Yi5jb20vdGFiLWdsL2FpZC1zZGtcIiwgb3ZlcnZpZXdQYXRoOiBET0NTX1BBVEhTLmFjZUlkU2RrLFxuICAgIGl0ZW1zOiBbXG4gICAgICB7IHRleHQ6IFwiT3ZlcnZpZXdcIiwgbGluazogRE9DU19QQVRIUy5hY2VJZFNkayB9LFxuICAgICAgeyB0ZXh0OiBcIlJlYWN0XCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtSZWFjdCB9LFxuICAgICAgeyB0ZXh0OiBcIlNlcnZlciAvIFNTUlwiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrU2VydmVyIH0sXG4gICAgICB7IHRleHQ6IFwiQW5kcm9pZFwiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrQW5kcm9pZCB9LFxuICAgICAgeyB0ZXh0OiBcImlPU1wiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrSW9zIH0sXG4gICAgICB7IHRleHQ6IFwiUHl0aG9uXCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtQeXRob24gfSxcbiAgICAgIHsgdGV4dDogXCJHb1wiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrR28gfSxcbiAgICAgIHsgdGV4dDogXCJSdXN0XCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtSdXN0IH0sXG4gICAgICB7IHRleHQ6IFwiRGFydFwiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrRGFydCB9LFxuICAgICAgeyB0ZXh0OiBcIkZsdXR0ZXJcIiwgbGluazogRE9DU19QQVRIUy5hY2VJZFNka0ZsdXR0ZXIgfSxcbiAgICAgIHsgdGV4dDogXCJQSFBcIiwgbGluazogRE9DU19QQVRIUy5hY2VJZFNka1BocCB9LFxuICAgICAgeyB0ZXh0OiBcIkVycm9yc1wiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrRXJyb3JzIH0sXG4gICAgICB7IHRleHQ6IFwiTWlncmF0aW9uXCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtNaWdyYXRpb24gfSxcbiAgICAgIHsgdGV4dDogXCJFeGFtcGxlc1wiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrRXhhbXBsZXMgfVxuICAgIF1cbiAgfSxcbiAge1xuICAgIG5hbWU6IFwiQWNlIElEIENMSVwiLCB1cmw6IFwiaHR0cHM6Ly9naXRodWIuY29tL3RhYi1nbC9haWQtY2xpXCIsIG92ZXJ2aWV3UGF0aDogRE9DU19QQVRIUy5haWRDbGksXG4gICAgaXRlbXM6IFtcbiAgICAgIHsgdGV4dDogXCJPdmVydmlld1wiLCBsaW5rOiBET0NTX1BBVEhTLmFpZENsaSB9LFxuICAgICAgeyB0ZXh0OiBcIkNvbW1hbmQgcmVmZXJlbmNlXCIsIGxpbms6IERPQ1NfUEFUSFMuYWlkQ2xpQ29tbWFuZHMgfVxuICAgIF1cbiAgfVxuXSk7XG4vLyBPbmx5IHRoZSB3ZWlnaHRzIHRoZSB0aGVtZSBhbmQgdGhlIEFzdHJ5eC9SYXJlIFVJIGlzbGFuZHMgYWN0dWFsbHkgdXNlICg0MDAsXG4vLyA1MDAsIDYwMCwgNzAwKTsgcmVxdWVzdGluZyAzMDAvODAwLzkwMCBhZGRlZCBmb250IGZpbGVzIG5vdGhpbmcgcmVuZGVycy5cbmV4cG9ydCBjb25zdCBUWVBPR1JBUEhZX0ZPTlRfVVJMID0gXCJodHRwczovL2ZvbnRzLmdvb2dsZWFwaXMuY29tL2NzczI/ZmFtaWx5PUZpZ3RyZWU6d2dodEA0MDA7NTAwOzYwMDs3MDAmZGlzcGxheT1zd2FwXCI7XG5leHBvcnQgY29uc3QgRElTUExBWV9GT05UX1VSTCA9IHByb2Nlc3MuZW52LlZJVEVQUkVTU19ESVNQTEFZX0ZPTlRfVVJMIHx8IFwiaHR0cHM6Ly9mb250cy5nb29nbGVhcGlzLmNvbS9jc3MyP2ZhbWlseT1JbnN0cnVtZW50K1NlcmlmOml0YWxAMDsxJmRpc3BsYXk9c3dhcFwiO1xuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvc2NyYXRjaC93b3JrL2FjZS1kb2NzL2RvY3MvLnZpdGVwcmVzc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiL3NjcmF0Y2gvd29yay9hY2UtZG9jcy9kb2NzLy52aXRlcHJlc3Mvc2VvLWRhdGEuanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL3NjcmF0Y2gvd29yay9hY2UtZG9jcy9kb2NzLy52aXRlcHJlc3Mvc2VvLWRhdGEuanNcIjtpbXBvcnQgeyBleGVjRmlsZVN5bmMgfSBmcm9tIFwibm9kZTpjaGlsZF9wcm9jZXNzXCI7XG5pbXBvcnQgeyByZWFkRmlsZVN5bmMgfSBmcm9tIFwibm9kZTpmc1wiO1xuaW1wb3J0IHsgZmlsZVVSTFRvUGF0aCB9IGZyb20gXCJub2RlOnVybFwiO1xuaW1wb3J0IHBhdGggZnJvbSBcIm5vZGU6cGF0aFwiO1xuXG5jb25zdCBET0NTX0RJUiA9IGZpbGVVUkxUb1BhdGgobmV3IFVSTChcIi4uXCIsIGltcG9ydC5tZXRhLnVybCkpO1xuY29uc3QgUkVQT19ESVIgPSBwYXRoLnJlc29sdmUoRE9DU19ESVIsIFwiLi5cIik7XG5cbmZ1bmN0aW9uIHBsYWluKG1hcmtkb3duKSB7XG4gIHJldHVybiBtYXJrZG93blxuICAgIC5yZXBsYWNlKC9gYGBbXFxzXFxTXSo/YGBgL2csIFwiIFwiKVxuICAgIC5yZXBsYWNlKC8hXFxbW15cXF1dKlxcXVxcKFteKV0qXFwpL2csIFwiIFwiKVxuICAgIC5yZXBsYWNlKC9cXFsoW15cXF1dKylcXF1cXChbXildKlxcKS9nLCBcIiQxXCIpXG4gICAgLnJlcGxhY2UoL2AoW15gXSspYC9nLCBcIiQxXCIpXG4gICAgLnJlcGxhY2UoL1xcKlxcKihbXipdKylcXCpcXCovZywgXCIkMVwiKVxuICAgIC5yZXBsYWNlKC9cXCooW14qXSspXFwqL2csIFwiJDFcIilcbiAgICAucmVwbGFjZSgvPFtePl0rPi9nLCBcIiBcIilcbiAgICAucmVwbGFjZSgvXlxccypbLSpdXFxzKy9nbSwgXCJcIilcbiAgICAucmVwbGFjZSgvXFxzKy9nLCBcIiBcIilcbiAgICAudHJpbSgpO1xufVxuXG4vKipcbiAqIEV4dHJhY3RzIHF1ZXN0aW9uL2Fuc3dlciBwYWlycyBmcm9tIGEgcGFnZSdzIEZBUSBzZWN0aW9uOiBhbiBIMiB3aG9zZSB0ZXh0XG4gKiBtZW50aW9ucyBGQVFzIG9yIGNvbW1vbiBxdWVzdGlvbnMsIHdpdGggZWFjaCBIMyBhcyBhIHF1ZXN0aW9uIGFuZCB0aGUgdGV4dFxuICogdXAgdG8gdGhlIG5leHQgaGVhZGluZyBhcyBpdHMgYW5zd2VyLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZXh0cmFjdEZhcShtYXJrZG93biwgeyBtYXhBbnN3ZXIgPSA2MDAgfSA9IHt9KSB7XG4gIGNvbnN0IGxpbmVzID0gbWFya2Rvd24uc3BsaXQoL1xccj9cXG4vKTtcbiAgY29uc3QgZmFxU3RhcnQgPSBsaW5lcy5maW5kSW5kZXgoKGxpbmUpID0+IC9eIyNcXHMrLiooZnJlcXVlbnRseSBhc2tlZHxjb21tb24gcXVlc3Rpb25zfGZhcSkvaS50ZXN0KGxpbmUpKTtcbiAgaWYgKGZhcVN0YXJ0ID09PSAtMSkgcmV0dXJuIFtdO1xuICBjb25zdCBwYWlycyA9IFtdO1xuICBsZXQgcXVlc3Rpb24gPSBudWxsO1xuICBsZXQgYW5zd2VyID0gW107XG4gIGNvbnN0IGZsdXNoID0gKCkgPT4ge1xuICAgIGlmIChxdWVzdGlvbiAmJiBhbnN3ZXIubGVuZ3RoKSB7XG4gICAgICBjb25zdCB0ZXh0ID0gcGxhaW4oYW5zd2VyLmpvaW4oXCJcXG5cIikpLnNsaWNlKDAsIG1heEFuc3dlcik7XG4gICAgICBpZiAodGV4dCkgcGFpcnMucHVzaCh7IHF1ZXN0aW9uOiBwbGFpbihxdWVzdGlvbiksIGFuc3dlcjogdGV4dCB9KTtcbiAgICB9XG4gICAgcXVlc3Rpb24gPSBudWxsO1xuICAgIGFuc3dlciA9IFtdO1xuICB9O1xuICBmb3IgKGNvbnN0IGxpbmUgb2YgbGluZXMuc2xpY2UoZmFxU3RhcnQgKyAxKSkge1xuICAgIGlmICgvXiMjXFxzLy50ZXN0KGxpbmUpKSBicmVhaztcbiAgICBjb25zdCBoMyA9IGxpbmUubWF0Y2goL14jIyNcXHMrKC4rKSQvKTtcbiAgICBpZiAoaDMpIHtcbiAgICAgIGZsdXNoKCk7XG4gICAgICBxdWVzdGlvbiA9IGgzWzFdO1xuICAgIH0gZWxzZSBpZiAocXVlc3Rpb24pIHtcbiAgICAgIGFuc3dlci5wdXNoKGxpbmUpO1xuICAgIH1cbiAgfVxuICBmbHVzaCgpO1xuICByZXR1cm4gcGFpcnM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWFkUGFnZVNvdXJjZShwYWdlKSB7XG4gIHRyeSB7XG4gICAgcmV0dXJuIHJlYWRGaWxlU3luYyhwYXRoLmpvaW4oRE9DU19ESVIsIHBhZ2UpLCBcInV0ZjhcIik7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBcIlwiO1xuICB9XG59XG5cbi8qKiBJU08gZGF0ZSBvZiB0aGUgbGFzdCBjb21taXQgdGhhdCB0b3VjaGVkIHRoZSBwYWdlLCBvciBudWxsIG91dHNpZGUgYSBnaXQgY2hlY2tvdXQuICovXG5leHBvcnQgZnVuY3Rpb24gbGFzdE1vZGlmaWVkKHBhZ2UpIHtcbiAgdHJ5IHtcbiAgICBjb25zdCBvdXQgPSBleGVjRmlsZVN5bmMoXCJnaXRcIiwgW1wibG9nXCIsIFwiLTFcIiwgXCItLWZvcm1hdD0lY0lcIiwgXCItLVwiLCBwYXRoLmpvaW4oXCJkb2NzXCIsIHBhZ2UpXSwge1xuICAgICAgY3dkOiBSRVBPX0RJUixcbiAgICAgIHN0ZGlvOiBbXCJpZ25vcmVcIiwgXCJwaXBlXCIsIFwiaWdub3JlXCJdLFxuICAgICAgZW5jb2Rpbmc6IFwidXRmOFwiXG4gICAgfSkudHJpbSgpO1xuICAgIHJldHVybiBvdXQgfHwgbnVsbDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cbn1cbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiL3NjcmF0Y2gvd29yay9hY2UtZG9jcy9kb2NzLy52aXRlcHJlc3NcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIi9zY3JhdGNoL3dvcmsvYWNlLWRvY3MvZG9jcy8udml0ZXByZXNzL3Nlby5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vc2NyYXRjaC93b3JrL2FjZS1kb2NzL2RvY3MvLnZpdGVwcmVzcy9zZW8uanNcIjtpbXBvcnQgeyBCTFVFU0tZLCBMQU5HVUFHRSwgT1JHLCBQUk9KRUNUUywgUk9CT1RTLCBTSVRFLCBTSVRFX0lDT04gfSBmcm9tIFwiLi9zaXRlLWNvbnN0YW50cy5qc1wiO1xuaW1wb3J0IHsgZXh0cmFjdEZhcSwgbGFzdE1vZGlmaWVkLCByZWFkUGFnZVNvdXJjZSB9IGZyb20gXCIuL3Nlby1kYXRhLmpzXCI7XG5cbmZ1bmN0aW9uIHNlcmlhbGl6ZUpTT05Gb3JIVE1MKHZhbHVlKSB7XG4gIHJldHVybiBKU09OLnN0cmluZ2lmeSh2YWx1ZSlcbiAgICAucmVwbGFjZSgvPC9nLCBcIlxcXFx1MDAzY1wiKVxuICAgIC5yZXBsYWNlKC8+L2csIFwiXFxcXHUwMDNlXCIpXG4gICAgLnJlcGxhY2UoLyYvZywgXCJcXFxcdTAwMjZcIik7XG59XG5cbi8qKiBCdWlsZCBjYW5vbmljYWwsIHNvY2lhbCwgYW5kIHN0cnVjdHVyZWQtZGF0YSBtZXRhZGF0YSBmb3IgYSBWaXRlUHJlc3MgcGFnZS4gKi9cbmV4cG9ydCBmdW5jdGlvbiB0cmFuc2Zvcm1IZWFkKHsgcGFnZSwgdGl0bGUsIGRlc2NyaXB0aW9uIH0pIHtcbiAgaWYgKHBhZ2UgPT09IFwiNDA0Lm1kXCIpIHJldHVybiBbW1wibWV0YVwiLCB7IG5hbWU6IFwicm9ib3RzXCIsIGNvbnRlbnQ6IFwibm9pbmRleCxmb2xsb3dcIiB9XV07XG4gIC8vIFRoZSAvYWRtaW4gcGFuZWwgaXMgYSBwcml2YXRlIHRvb2wsIG5vdCBhIGRvY3VtZW50YXRpb24gcGFnZToga2VlcCBpdCBvdXRcbiAgLy8gb2Ygc2VhcmNoIHJlc3VsdHMgYW5kIGdpdmUgaXQgbm8gY2Fub25pY2FsIFVSTCBvciBzdHJ1Y3R1cmVkIGRhdGEuXG4gIGlmIChwYWdlLnN0YXJ0c1dpdGgoXCJhZG1pbi9cIikpIHJldHVybiBbW1wibWV0YVwiLCB7IG5hbWU6IFwicm9ib3RzXCIsIGNvbnRlbnQ6IFwibm9pbmRleCxub2ZvbGxvd1wiIH1dXTtcblxuICBjb25zdCBjbGVhblBhZ2UgPSBwYWdlID09PSBcImluZGV4Lm1kXCJcbiAgICA/IFwiXCJcbiAgICA6IHBhZ2UucmVwbGFjZSgvXFwubWQkLywgXCJcIikucmVwbGFjZSgvXFwvaW5kZXgkLywgXCJcIik7XG4gIGNvbnN0IGNhbm9uaWNhbCA9IGNsZWFuUGFnZSA/IGAke1NJVEV9LyR7Y2xlYW5QYWdlfWAgOiBgJHtTSVRFfS9gO1xuXG4gIC8vIFByb2plY3QgbWV0YWRhdGEgdXNlcyBvdmVydmlld1BhdGgvaXRlbXMsIG5vdCBhIHBhZ2VzIGFycmF5LlxuICAvLyBLZWVwIHRoZSBvcHRpb25hbCBwYWdlcyBjaGVjayBmb3IgY29tcGF0aWJpbGl0eSB3aXRoIG9sZGVyIG1ldGFkYXRhIGVudHJpZXMuXG4gIGNvbnN0IHByb2plY3QgPSBQUk9KRUNUUy5maW5kKChjYW5kaWRhdGUpID0+XG4gICAgY2FuZGlkYXRlLnBhZ2VzPy5pbmNsdWRlcyhwYWdlKSB8fFxuICAgIGNhbmRpZGF0ZS5vdmVydmlld1BhdGg/LnJlcGxhY2UoL15cXC8rfFxcLyskL2csIFwiXCIpID09PSBjbGVhblBhZ2VcbiAgKTtcblxuICBjb25zdCBtb2RpZmllZCA9IHBhZ2UgPT09IFwiaW5kZXgubWRcIiA/IG51bGwgOiBsYXN0TW9kaWZpZWQocGFnZSk7XG5cbiAgY29uc3QgZ3JhcGggPSBbXG4gICAge1xuICAgICAgXCJAdHlwZVwiOiBcIk9yZ2FuaXphdGlvblwiLFxuICAgICAgXCJAaWRcIjogYCR7U0lURX0vI29yZ2FuaXphdGlvbmAsXG4gICAgICBuYW1lOiBcIlRoZSBBY2UgQmFzZVwiLFxuICAgICAgdXJsOiBPUkcgKyBcIi9cIixcbiAgICAgIGxvZ286IFNJVEVfSUNPTixcbiAgICAgIHNhbWVBczogW0JMVUVTS1ldXG4gICAgfSxcbiAgICB7XG4gICAgICBcIkB0eXBlXCI6IFwiV2ViU2l0ZVwiLFxuICAgICAgXCJAaWRcIjogYCR7U0lURX0vI3dlYnNpdGVgLFxuICAgICAgbmFtZTogXCJUaGUgQWNlIEJhc2UgRG9jdW1lbnRhdGlvblwiLFxuICAgICAgdXJsOiBgJHtTSVRFfS9gLFxuICAgICAgcHVibGlzaGVyOiB7IFwiQGlkXCI6IGAke1NJVEV9LyNvcmdhbml6YXRpb25gIH0sXG4gICAgICBpbkxhbmd1YWdlOiBMQU5HVUFHRVxuICAgIH0sXG4gICAge1xuICAgICAgXCJAdHlwZVwiOiBcIldlYlBhZ2VcIixcbiAgICAgIFwiQGlkXCI6IGAke2Nhbm9uaWNhbH0jd2VicGFnZWAsXG4gICAgICB1cmw6IGNhbm9uaWNhbCxcbiAgICAgIG5hbWU6IHRpdGxlLFxuICAgICAgZGVzY3JpcHRpb24sXG4gICAgICBpc1BhcnRPZjogeyBcIkBpZFwiOiBgJHtTSVRFfS8jd2Vic2l0ZWAgfSxcbiAgICAgIHB1Ymxpc2hlcjogeyBcIkBpZFwiOiBgJHtTSVRFfS8jb3JnYW5pemF0aW9uYCB9LFxuICAgICAgaW5MYW5ndWFnZTogTEFOR1VBR0VcbiAgICB9XG4gIF07XG5cbiAgaWYgKHByb2plY3QpIHtcbiAgICBncmFwaC5wdXNoKHtcbiAgICAgIFwiQHR5cGVcIjogXCJTb2Z0d2FyZUFwcGxpY2F0aW9uXCIsXG4gICAgICBcIkBpZFwiOiBgJHtjYW5vbmljYWx9I3NvZnR3YXJlYCxcbiAgICAgIG5hbWU6IHByb2plY3QubmFtZSxcbiAgICAgIGFwcGxpY2F0aW9uQ2F0ZWdvcnk6IFwiRGV2ZWxvcGVyQXBwbGljYXRpb25cIixcbiAgICAgIHVybDogcHJvamVjdC51cmwsXG4gICAgICBkb2N1bWVudGF0aW9uOiBjYW5vbmljYWwsXG4gICAgICBwcm92aWRlcjogeyBcIkBpZFwiOiBgJHtTSVRFfS8jb3JnYW5pemF0aW9uYCB9XG4gICAgfSk7XG4gIH1cblxuICBpZiAocGFnZSAhPT0gXCJpbmRleC5tZFwiKSB7XG4gICAgZ3JhcGgucHVzaCh7XG4gICAgICBcIkB0eXBlXCI6IFwiVGVjaEFydGljbGVcIixcbiAgICAgIFwiQGlkXCI6IGAke2Nhbm9uaWNhbH0jYXJ0aWNsZWAsXG4gICAgICBoZWFkbGluZTogdGl0bGUsXG4gICAgICBkZXNjcmlwdGlvbixcbiAgICAgIHVybDogY2Fub25pY2FsLFxuICAgICAgYXV0aG9yOiB7IFwiQHR5cGVcIjogXCJQZXJzb25cIiwgbmFtZTogXCJZYXNoIEd1cHRhXCIsIGFsdGVybmF0ZU5hbWU6IFwiQWNlIFlhc2hcIiwgdXJsOiBcImh0dHBzOi8vZ2l0aHViLmNvbS9hY2V5YXNoLWRldlwiIH0sXG4gICAgICBwdWJsaXNoZXI6IHsgXCJAaWRcIjogYCR7U0lURX0vI29yZ2FuaXphdGlvbmAgfSxcbiAgICAgIG1haW5FbnRpdHlPZlBhZ2U6IHsgXCJAaWRcIjogYCR7Y2Fub25pY2FsfSN3ZWJwYWdlYCB9LFxuICAgICAgaW5MYW5ndWFnZTogTEFOR1VBR0UsXG4gICAgICAuLi4obW9kaWZpZWQgPyB7IGRhdGVNb2RpZmllZDogbW9kaWZpZWQgfSA6IHt9KVxuICAgIH0pO1xuICB9XG5cbiAgY29uc3QgZmFxID0gZXh0cmFjdEZhcShyZWFkUGFnZVNvdXJjZShwYWdlKSk7XG4gIGlmIChmYXEubGVuZ3RoKSB7XG4gICAgZ3JhcGgucHVzaCh7XG4gICAgICBcIkB0eXBlXCI6IFwiRkFRUGFnZVwiLFxuICAgICAgXCJAaWRcIjogYCR7Y2Fub25pY2FsfSNmYXFgLFxuICAgICAgdXJsOiBjYW5vbmljYWwsXG4gICAgICBpbkxhbmd1YWdlOiBMQU5HVUFHRSxcbiAgICAgIG1haW5FbnRpdHk6IGZhcS5tYXAoKGl0ZW0pID0+ICh7XG4gICAgICAgIFwiQHR5cGVcIjogXCJRdWVzdGlvblwiLFxuICAgICAgICBuYW1lOiBpdGVtLnF1ZXN0aW9uLFxuICAgICAgICBhY2NlcHRlZEFuc3dlcjogeyBcIkB0eXBlXCI6IFwiQW5zd2VyXCIsIHRleHQ6IGl0ZW0uYW5zd2VyIH1cbiAgICAgIH0pKVxuICAgIH0pO1xuICB9XG5cbiAgY29uc3QgYnJlYWRjcnVtYnMgPSBbeyBcIkB0eXBlXCI6IFwiTGlzdEl0ZW1cIiwgcG9zaXRpb246IDEsIG5hbWU6IFwiSG9tZVwiLCBpdGVtOiBgJHtTSVRFfS9gIH1dO1xuICBpZiAoY2xlYW5QYWdlKSB7XG4gICAgY2xlYW5QYWdlLnNwbGl0KFwiL1wiKS5mb3JFYWNoKChwYXJ0LCBpbmRleCwgcGFydHMpID0+IHtcbiAgICAgIGJyZWFkY3J1bWJzLnB1c2goe1xuICAgICAgICBcIkB0eXBlXCI6IFwiTGlzdEl0ZW1cIixcbiAgICAgICAgcG9zaXRpb246IGluZGV4ICsgMixcbiAgICAgICAgbmFtZTogcGFydC5yZXBsYWNlKC8tL2csIFwiIFwiKS5yZXBsYWNlKC9cXGJcXHcvZywgKGNoYXJhY3RlcikgPT4gY2hhcmFjdGVyLnRvVXBwZXJDYXNlKCkpLFxuICAgICAgICBpdGVtOiBgJHtTSVRFfS8ke3BhcnRzLnNsaWNlKDAsIGluZGV4ICsgMSkuam9pbihcIi9cIil9YFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cbiAgZ3JhcGgucHVzaCh7IFwiQHR5cGVcIjogXCJCcmVhZGNydW1iTGlzdFwiLCBcIkBpZFwiOiBgJHtjYW5vbmljYWx9I2JyZWFkY3J1bWJgLCBpdGVtTGlzdEVsZW1lbnQ6IGJyZWFkY3J1bWJzIH0pO1xuXG4gIHJldHVybiBbXG4gICAgW1wibGlua1wiLCB7IHJlbDogXCJjYW5vbmljYWxcIiwgaHJlZjogY2Fub25pY2FsIH1dLFxuICAgIFtcImxpbmtcIiwgeyByZWw6IFwiYWx0ZXJuYXRlXCIsIHR5cGU6IFwidGV4dC9tYXJrZG93blwiLCBocmVmOiBgJHtTSVRFfS8ke3BhZ2V9YCB9XSxcbiAgICBbXCJtZXRhXCIsIHsgbmFtZTogXCJyb2JvdHNcIiwgY29udGVudDogUk9CT1RTIH1dLFxuICAgIFtcIm1ldGFcIiwgeyBwcm9wZXJ0eTogXCJvZzp0aXRsZVwiLCBjb250ZW50OiB0aXRsZSB9XSxcbiAgICBbXCJtZXRhXCIsIHsgcHJvcGVydHk6IFwib2c6ZGVzY3JpcHRpb25cIiwgY29udGVudDogZGVzY3JpcHRpb24gfV0sXG4gICAgW1wibWV0YVwiLCB7IHByb3BlcnR5OiBcIm9nOnVybFwiLCBjb250ZW50OiBjYW5vbmljYWwgfV0sXG4gICAgW1wibWV0YVwiLCB7IHByb3BlcnR5OiBcIm9nOnR5cGVcIiwgY29udGVudDogcGFnZSA9PT0gXCJpbmRleC5tZFwiID8gXCJ3ZWJzaXRlXCIgOiBcImFydGljbGVcIiB9XSxcbiAgICBbXCJtZXRhXCIsIHsgbmFtZTogXCJ0d2l0dGVyOnRpdGxlXCIsIGNvbnRlbnQ6IHRpdGxlIH1dLFxuICAgIFtcIm1ldGFcIiwgeyBuYW1lOiBcInR3aXR0ZXI6ZGVzY3JpcHRpb25cIiwgY29udGVudDogZGVzY3JpcHRpb24gfV0sXG4gICAgW1wic2NyaXB0XCIsIHsgdHlwZTogXCJhcHBsaWNhdGlvbi9sZCtqc29uXCIgfSwgc2VyaWFsaXplSlNPTkZvckhUTUwoeyBcIkBjb250ZXh0XCI6IFwiaHR0cHM6Ly9zY2hlbWEub3JnXCIsIFwiQGdyYXBoXCI6IGdyYXBoIH0pXVxuICBdO1xufVxuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvc2NyYXRjaC93b3JrL2FjZS1kb2NzL2RvY3MvLnZpdGVwcmVzc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiL3NjcmF0Y2gvd29yay9hY2UtZG9jcy9kb2NzLy52aXRlcHJlc3MvbGxtcy1mdWxsLmpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9zY3JhdGNoL3dvcmsvYWNlLWRvY3MvZG9jcy8udml0ZXByZXNzL2xsbXMtZnVsbC5qc1wiO2ltcG9ydCB7IHJlYWRGaWxlIH0gZnJvbSBcIm5vZGU6ZnMvcHJvbWlzZXNcIjtcbmltcG9ydCBwYXRoIGZyb20gXCJub2RlOnBhdGhcIjtcbmltcG9ydCB7IFNJVEUgfSBmcm9tIFwiLi9zaXRlLWNvbnN0YW50cy5qc1wiO1xuXG5jb25zdCBFWENMVURFRCA9IG5ldyBTZXQoW1wiNDA0Lm1kXCJdKTtcbmNvbnN0IFBSSVZBVEVfUFJFRklYRVMgPSBbXCJhZG1pbi9cIl07XG5cbi8qKiBQYWdlcyB0aGF0IGFyZSBwYXJ0IG9mIHRoZSBzaXRlIGJ1dCBub3QgcGFydCBvZiB0aGUgcHVibGljIGRvY3VtZW50YXRpb24uICovXG5leHBvcnQgZnVuY3Rpb24gaXNQdWJsaWNQYWdlKHBhZ2UpIHtcbiAgcmV0dXJuICFFWENMVURFRC5oYXMocGFnZSkgJiYgIVBSSVZBVEVfUFJFRklYRVMuc29tZSgocHJlZml4KSA9PiBwYWdlLnN0YXJ0c1dpdGgocHJlZml4KSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzdHJpcEZyb250bWF0dGVyKHNvdXJjZSkge1xuICByZXR1cm4gc291cmNlLnJlcGxhY2UoL14tLS1cXHI/XFxuW1xcc1xcU10qP1xccj9cXG4tLS1cXHI/XFxuPy8sIFwiXCIpLnRyaW0oKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBhZ2VUaXRsZShzb3VyY2UsIGZhbGxiYWNrKSB7XG4gIGNvbnN0IGZtID0gc291cmNlLm1hdGNoKC9eLS0tXFxyP1xcbltcXHNcXFNdKj9edGl0bGU6XFxzKlwiPyhbXlwiXFxyXFxuXSs/KVwiP1xccyokL20pO1xuICBpZiAoZm0pIHJldHVybiBmbVsxXTtcbiAgY29uc3QgaDEgPSBzb3VyY2UubWF0Y2goL14jXFxzKyguKykkL20pO1xuICByZXR1cm4gaDEgPyBoMVsxXS50cmltKCkgOiBmYWxsYmFjaztcbn1cblxuLyoqXG4gKiBCdWlsZHMgL2xsbXMtZnVsbC50eHQ6IGV2ZXJ5IHB1YmxpYyBwYWdlIGFzIE1hcmtkb3duLCBpbiBzaXRlIG9yZGVyLCBlYWNoXG4gKiBwcmVjZWRlZCBieSBpdHMgY2Fub25pY2FsIFVSTC4gQWdlbnRzIGNhbiBpbmdlc3QgdGhlIHdob2xlIGRvY3VtZW50YXRpb24gaW5cbiAqIG9uZSByZXF1ZXN0IGluc3RlYWQgb2YgY3Jhd2xpbmcgcGFnZSBieSBwYWdlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gYnVpbGRMbG1zRnVsbChzcmNEaXIsIHBhZ2VzKSB7XG4gIGNvbnN0IHNlY3Rpb25zID0gW107XG4gIGZvciAoY29uc3QgcGFnZSBvZiBwYWdlcy5maWx0ZXIoaXNQdWJsaWNQYWdlKSkge1xuICAgIGNvbnN0IHNvdXJjZSA9IGF3YWl0IHJlYWRGaWxlKHBhdGguam9pbihzcmNEaXIsIHBhZ2UpLCBcInV0ZjhcIik7XG4gICAgY29uc3QgY2xlYW4gPSBwYWdlID09PSBcImluZGV4Lm1kXCIgPyBcIlwiIDogcGFnZS5yZXBsYWNlKC9cXC5tZCQvLCBcIlwiKS5yZXBsYWNlKC9cXC9pbmRleCQvLCBcIlwiKTtcbiAgICBjb25zdCB1cmwgPSBjbGVhbiA/IGAke1NJVEV9LyR7Y2xlYW59YCA6IGAke1NJVEV9L2A7XG4gICAgY29uc3QgdGl0bGUgPSBwYWdlVGl0bGUoc291cmNlLCBjbGVhbiB8fCBcIkhvbWVcIik7XG4gICAgc2VjdGlvbnMucHVzaChgIyMgJHt0aXRsZX1cXG5cXG5Tb3VyY2U6ICR7dXJsfVxcblxcbiR7c3RyaXBGcm9udG1hdHRlcihzb3VyY2UpfWApO1xuICB9XG4gIHJldHVybiBbXG4gICAgXCIjIFRoZSBBY2UgQmFzZSBEb2N1bWVudGF0aW9uIChmdWxsIHRleHQpXCIsXG4gICAgXCJcIixcbiAgICBgPiBDb21wbGV0ZSBNYXJrZG93biBvZiAke1NJVEV9LiBGb3IgYSBzaG9ydCBpbmRleCBzZWUgJHtTSVRFfS9sbG1zLnR4dC5gLFxuICAgIFwiXCIsXG4gICAgc2VjdGlvbnMuam9pbihcIlxcblxcbi0tLVxcblxcblwiKSxcbiAgICBcIlwiXG4gIF0uam9pbihcIlxcblwiKTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBMFIsU0FBUyxVQUFVLE9BQU8sWUFBQUEsV0FBVSxNQUFNLGlCQUFpQjtBQUNyVixPQUFPQyxXQUFVO0FBQ2pCLFNBQVMsaUJBQUFDLHNCQUFxQjtBQUM5QixTQUFTLG9CQUFvQjtBQUM3QixPQUFPLGlCQUFpQjs7O0FDSnFSLElBQU0sZUFBZTtBQUUzVCxJQUFNLGlCQUFpQjtBQUN2QixJQUFNLGFBQWE7OztBQ0hnUixJQUFNLGtCQUFrQjtBQUNsVSxJQUFNLGdCQUFnQixRQUFRLElBQUksY0FBYyxRQUFRLElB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QUFlLGtDQUE2QixNQUFNLFdBQVcsZUFBZTtBQUFBLFVBQ3BHLEVBQUUsTUFBTSxXQUFXLGVBQWUsNkJBQXdCLE1BQU0sV0FBVyxnQkFBZ0I7QUFBQSxVQUMzRixFQUFFLE1BQU0sT0FBTyxlQUFlLHlCQUFvQixNQUFNLFdBQVcsWUFBWTtBQUFBLFVBQy9FLEVBQUUsTUFBTSxVQUFVLGVBQWUsNEJBQXVCLE1BQU0sV0FBVyxlQUFlO0FBQUEsVUFDeEYsRUFBRSxNQUFNLE1BQU0sZUFBZSx3QkFBbUIsTUFBTSxXQUFXLFdBQVc7QUFBQSxVQUM1RSxFQUFFLE1BQU0sUUFBUSxlQUFlLDBCQUFxQixNQUFNLFdBQVcsYUFBYTtBQUFBLFVBQ2xGLEVBQUUsTUFBTSxVQUFVLGVBQWUsNEJBQXVCLE1BQU0sV0FBVyxlQUFlO0FBQUEsVUFDeEYsRUFBRSxNQUFNLGFBQWEsZUFBZSwrQkFBMEIsTUFBTSxXQUFXLGtCQUFrQjtBQUFBLFVBQ2pHLEVBQUUsTUFBTSxZQUFZLGVBQWUsOEJBQXlCLE1BQU0sV0FBVyxpQkFBaUI7QUFBQSxRQUNoRztBQUFBLE1BQ0Y7QUFBQSxNQUNBO0FBQUEsUUFDRSxNQUFNO0FBQUEsUUFDTixPQUFPO0FBQUEsVUFDTCxFQUFFLE1BQU0sWUFBWSxlQUFlLGNBQWMsTUFBTSxXQUFXLE9BQU87QUFBQSxVQUN6RSxFQUFFLE1BQU0scUJBQXFCLGVBQWUsdUNBQWtDLE1BQU0sV0FBVyxlQUFlO0FBQUEsUUFDaEg7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0EsUUFBUSxFQUFFLFVBQVUsUUFBUTtBQUFBLElBQzVCLFNBQVMsRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLEdBQUcsT0FBTyxlQUFlO0FBQUEsSUFDaEQsYUFBYTtBQUFBLE1BQ1gsRUFBRSxNQUFNLEVBQUUsS0FBSyxhQUFhLEdBQUcsTUFBTSxTQUFTLFdBQVcsd0JBQXdCO0FBQUEsTUFDakYsRUFBRSxNQUFNLEVBQUUsS0FBSyxlQUFlLEdBQUcsTUFBTSxxQ0FBcUMsV0FBVyxxQkFBcUI7QUFBQSxNQUM1RyxFQUFFLE1BQU0sRUFBRSxLQUFLLFdBQVcsR0FBRyxNQUFNLDRCQUE0QixXQUFXLDJCQUEyQjtBQUFBLElBQ3ZHO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxXQUFXO0FBQUEsSUFDYjtBQUFBLEVBQ0Y7QUFDRixDQUFDOyIsCiAgIm5hbWVzIjogWyJyZWFkRmlsZSIsICJwYXRoIiwgImZpbGVVUkxUb1BhdGgiLCAicGF0aCIsICJwYXRoIiwgIl9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwiLCAiRE9DU19ESVIiLCAiZmlsZVVSTFRvUGF0aCIsICJwYXRoIiwgInJlYWRGaWxlIl0KfQo=
