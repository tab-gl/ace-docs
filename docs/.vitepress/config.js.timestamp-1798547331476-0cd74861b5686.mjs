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
function isPrivateRoute(url) {
  return /(^|\/)admin(\/|$)/.test(String(url || ""));
}
var DOCS_PATHS = Object.freeze({
  home: "/",
  about: "/about",
  projects: "/projects",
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
function firstPublished(page) {
  try {
    const out = execFileSync("git", ["log", "--diff-filter=A", "--format=%cI", "--", path.join("docs", page)], {
      cwd: REPO_DIR,
      stdio: ["ignore", "pipe", "ignore"],
      encoding: "utf8"
    }).trim();
    if (!out) return null;
    return out.split(/\r?\n/).filter(Boolean).pop() || null;
  } catch {
    return null;
  }
}
function pageForUrl(url) {
  let pathname = String(url || "");
  if (/^https?:\/\//i.test(pathname)) {
    try {
      pathname = new URL(pathname).pathname;
    } catch {
      return null;
    }
  }
  pathname = pathname.replace(/^\/+|\/+$/g, "");
  if (!pathname) return "index.md";
  return `${pathname}.md`;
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
  const published = page === "index.md" ? null : firstPublished(page);
  const graph = [
    {
      "@type": "Organization",
      "@id": `${ORG}/#organization`,
      name: "The Ace Base",
      alternateName: ["Ace Base", "TAB"],
      url: ORG + "/",
      description: "The Ace Base is an independent technology organization launched 31 July 2025 and based in India. It builds Ace ID, AIDC, the Ace ID SDK and CLI, and Typace. It is self-funded and not yet a registered entity.",
      foundingDate: "2025-07-31",
      logo: SITE_ICON,
      address: {
        "@type": "PostalAddress",
        addressCountry: "IN"
      },
      knowsAbout: [
        "OpenID Connect",
        "OAuth 2.0",
        "identity and access management",
        "passkeys and multi-factor authentication",
        "developer tooling",
        "software development kits",
        "command-line developer tools",
        "web typography and font delivery"
      ],
      sameAs: [BLUESKY, "https://github.com/tab-gl", "https://instagram.com/tab.gl"],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "general enquiries",
        email: "hello@ace-base.cc",
        availableLanguage: "English"
      },
      founder: {
        "@type": "Person",
        name: "Yash Gupta",
        alternateName: "Ace Yash",
        url: "https://github.com/aceyash-dev"
      }
    },
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      name: "The Ace Base Documentation",
      url: `${SITE}/`,
      publisher: { "@id": `${ORG}/#organization` },
      inLanguage: LANGUAGE
    },
    {
      "@type": "WebPage",
      "@id": `${canonical}#webpage`,
      url: canonical,
      name: title,
      description,
      isPartOf: { "@id": `${SITE}/#website` },
      publisher: { "@id": `${ORG}/#organization` },
      ...project ? { mainEntity: { "@id": `${canonical}#software` } } : {},
      inLanguage: LANGUAGE,
      ...modified ? { dateModified: modified } : {}
    }
  ];
  if (project) {
    const isAidc = project.name === "AIDC";
    graph.push({
      "@type": "SoftwareApplication",
      "@id": `${canonical}#software`,
      name: project.name,
      applicationCategory: "DeveloperApplication",
      url: project.url,
      documentation: canonical,
      provider: { "@id": `${ORG}/#organization` },
      ...isAidc ? {
        applicationSubCategory: "OAuth 2.0 and OpenID Connect developer console",
        operatingSystem: "Web browser",
        audience: { "@type": "Audience", audienceType: "Application developers" },
        featureList: [
          "Register and manage Ace ID applications",
          "Configure OAuth 2.0 and OpenID Connect client settings",
          "Manage sign-in and post-logout redirect URIs",
          "Configure requested identity scopes",
          "Manage application credentials and branding",
          "Review application activity and operational health"
        ]
      } : {}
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
      publisher: { "@id": `${ORG}/#organization` },
      mainEntityOfPage: { "@id": `${canonical}#webpage` },
      inLanguage: LANGUAGE,
      ...published ? { datePublished: published } : {},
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
    // The /admin panel is private, so it stays out of the public sitemap. Each URL carries
    // the page's last-commit date so a crawler can see what changed since its last visit.
    transformItems: (items) => items.filter((item) => !isPrivateRoute(item.url)).map((item) => {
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
    ["link", { rel: "preload", href: "/fonts/AceSans-Regular.woff2", as: "font", type: "font/woff2", crossorigin: "" }],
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiZG9jcy8udml0ZXByZXNzL2NvbmZpZy5qcyIsICJkb2NzLy52aXRlcHJlc3Mvc29jaWFsLWljb25zLmpzIiwgImRvY3MvLnZpdGVwcmVzcy9zaXRlLWNvbnN0YW50cy5qcyIsICJkb2NzLy52aXRlcHJlc3Mvc2VvLWRhdGEuanMiLCAiZG9jcy8udml0ZXByZXNzL3Nlby5qcyIsICJkb2NzLy52aXRlcHJlc3MvbGxtcy1mdWxsLmpzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiL3NjcmF0Y2gvd29yay9hY2UtZG9jcy9kb2NzLy52aXRlcHJlc3NcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIi9zY3JhdGNoL3dvcmsvYWNlLWRvY3MvZG9jcy8udml0ZXByZXNzL2NvbmZpZy5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vc2NyYXRjaC93b3JrL2FjZS1kb2NzL2RvY3MvLnZpdGVwcmVzcy9jb25maWcuanNcIjtpbXBvcnQgeyBjb3B5RmlsZSwgbWtkaXIsIHJlYWRGaWxlLCBzdGF0LCB3cml0ZUZpbGUgfSBmcm9tIFwibm9kZTpmcy9wcm9taXNlc1wiO1xuaW1wb3J0IHBhdGggZnJvbSBcIm5vZGU6cGF0aFwiO1xuaW1wb3J0IHsgZmlsZVVSTFRvUGF0aCB9IGZyb20gXCJub2RlOnVybFwiO1xuaW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSBcInZpdGVwcmVzc1wiO1xuaW1wb3J0IHRhaWx3aW5kY3NzIGZyb20gXCJAdGFpbHdpbmRjc3Mvdml0ZVwiO1xuaW1wb3J0IHsgQkxVRVNLWV9JQ09OLCBJTlNUQUdSQU1fSUNPTiwgRU1BSUxfSUNPTiB9IGZyb20gXCIuL3NvY2lhbC1pY29ucy5qc1wiO1xuaW1wb3J0IHtcbiAgQUVST19ET0NLX1VSTCwgQkxVRVNLWSwgRE9DU19QQVRIUywgTEFOR1VBR0UsIFNJVEUsIFNJVEVfSUNPTixcbiAgRElTUExBWV9GT05UX1VSTCwgaXNQcml2YXRlUm91dGVcbn0gZnJvbSBcIi4vc2l0ZS1jb25zdGFudHMuanNcIjtcbmltcG9ydCB7IHRyYW5zZm9ybUhlYWQgfSBmcm9tIFwiLi9zZW8uanNcIjtcbmltcG9ydCB7IGxhc3RNb2RpZmllZCwgcGFnZUZvclVybCB9IGZyb20gXCIuL3Nlby1kYXRhLmpzXCI7XG5pbXBvcnQgeyBidWlsZExsbXNGdWxsIH0gZnJvbSBcIi4vbGxtcy1mdWxsLmpzXCI7XG5cbmNvbnN0IERPQ1NfRElSID0gZmlsZVVSTFRvUGF0aChuZXcgVVJMKFwiLi5cIiwgaW1wb3J0Lm1ldGEudXJsKSk7XG5cbmZ1bmN0aW9uIHNlcnZlUmF3TWFya2Rvd25QbHVnaW4oKSB7XG4gIHJldHVybiB7XG4gICAgbmFtZTogXCJhY2UtZG9jcy1yYXctbWFya2Rvd25cIixcbiAgICBjb25maWd1cmVTZXJ2ZXIoc2VydmVyKSB7XG4gICAgICBzZXJ2ZXIubWlkZGxld2FyZXMudXNlKGFzeW5jIChyZXEsIHJlcywgbmV4dCkgPT4ge1xuICAgICAgICBpZiAoIXJlcS51cmwgfHwgKHJlcS5tZXRob2QgIT09IFwiR0VUXCIgJiYgcmVxLm1ldGhvZCAhPT0gXCJIRUFEXCIpKSByZXR1cm4gbmV4dCgpO1xuICAgICAgICBpZiAocmVxLmhlYWRlcnNbXCJzZWMtZmV0Y2gtZGVzdFwiXSA9PT0gXCJzY3JpcHRcIikgcmV0dXJuIG5leHQoKTtcbiAgICAgICAgY29uc3QgdXJsID0gbmV3IFVSTChyZXEudXJsLCBcImh0dHA6Ly9sb2NhbGhvc3RcIik7XG4gICAgICAgIGlmICh1cmwuc2VhcmNoIHx8ICF1cmwucGF0aG5hbWUuZW5kc1dpdGgoXCIubWRcIikpIHJldHVybiBuZXh0KCk7XG5cbiAgICAgICAgbGV0IGRlY29kZWRQYXRoO1xuICAgICAgICB0cnkge1xuICAgICAgICAgIGRlY29kZWRQYXRoID0gZGVjb2RlVVJJQ29tcG9uZW50KHVybC5wYXRobmFtZSkucmVwbGFjZSgvXlxcLysvLCBcIlwiKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgcmV0dXJuIG5leHQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IGZpbGVQYXRoID0gcGF0aC5yZXNvbHZlKERPQ1NfRElSLCBkZWNvZGVkUGF0aCk7XG4gICAgICAgIGNvbnN0IGRvY3NSb290ID0gcGF0aC5yZXNvbHZlKERPQ1NfRElSKTtcbiAgICAgICAgaWYgKCFmaWxlUGF0aC5zdGFydHNXaXRoKGRvY3NSb290ICsgcGF0aC5zZXApKSByZXR1cm4gbmV4dCgpO1xuXG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgY29uc3QgaW5mbyA9IGF3YWl0IHN0YXQoZmlsZVBhdGgpO1xuICAgICAgICAgIGlmICghaW5mby5pc0ZpbGUoKSkgcmV0dXJuIG5leHQoKTtcbiAgICAgICAgICBjb25zdCBjb250ZW50ID0gYXdhaXQgcmVhZEZpbGUoZmlsZVBhdGgsIFwidXRmOFwiKTtcbiAgICAgICAgICByZXMuc3RhdHVzQ29kZSA9IDIwMDtcbiAgICAgICAgICByZXMuc2V0SGVhZGVyKFwiQ29udGVudC1UeXBlXCIsIFwidGV4dC9tYXJrZG93bjsgY2hhcnNldD11dGYtOFwiKTtcbiAgICAgICAgICByZXMuZW5kKHJlcS5tZXRob2QgPT09IFwiSEVBRFwiID8gdW5kZWZpbmVkIDogY29udGVudCk7XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIG5leHQoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZW1pdE1hcmtkb3duRmlsZXMoc2l0ZUNvbmZpZykge1xuICBjb25zdCBwYWdlcyA9IHNpdGVDb25maWcucGFnZXMgPz8gW107XG4gIGF3YWl0IFByb21pc2UuYWxsKFxuICAgIHBhZ2VzLm1hcChhc3luYyAocGFnZSkgPT4ge1xuICAgICAgY29uc3Qgc3JjUGF0aCA9IHBhdGguam9pbihzaXRlQ29uZmlnLnNyY0RpciwgcGFnZSk7XG4gICAgICBjb25zdCBkZXN0UGF0aCA9IHBhdGguam9pbihzaXRlQ29uZmlnLm91dERpciwgcGFnZSk7XG4gICAgICBhd2FpdCBta2RpcihwYXRoLmRpcm5hbWUoZGVzdFBhdGgpLCB7IHJlY3Vyc2l2ZTogdHJ1ZSB9KTtcbiAgICAgIGF3YWl0IGNvcHlGaWxlKHNyY1BhdGgsIGRlc3RQYXRoKTtcbiAgICB9KVxuICApO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZW1pdExsbXNGdWxsKHNpdGVDb25maWcpIHtcbiAgY29uc3QgdGV4dCA9IGF3YWl0IGJ1aWxkTGxtc0Z1bGwoc2l0ZUNvbmZpZy5zcmNEaXIsIHNpdGVDb25maWcucGFnZXMgPz8gW10pO1xuICBhd2FpdCB3cml0ZUZpbGUocGF0aC5qb2luKHNpdGVDb25maWcub3V0RGlyLCBcImxsbXMtZnVsbC50eHRcIiksIHRleHQsIFwidXRmOFwiKTtcbn1cblxuZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKHtcbiAgdGl0bGU6IFwiVGhlIEFjZSBCYXNlIERvY3VtZW50YXRpb25cIixcbiAgdGl0bGVUZW1wbGF0ZTogXCI6dGl0bGUgfCBUaGUgQWNlIEJhc2VcIixcbiAgZGVzY3JpcHRpb246IFwiQ2xlYXIgZ3VpZGVzIHRvIFRoZSBBY2UgQmFzZSwgaXRzIHByb2plY3RzLCBhbmQgdGhlIHRvb2xzIGJlaGluZCB0aGVtLlwiLFxuICBsYW5nOiBMQU5HVUFHRSxcbiAgY2xlYW5VcmxzOiB0cnVlLFxuICBsYXN0VXBkYXRlZDogZmFsc2UsXG4gIHNpdGVtYXA6IHtcbiAgICBob3N0bmFtZTogU0lURSxcbiAgICAvLyBUaGUgL2FkbWluIHBhbmVsIGlzIHByaXZhdGUsIHNvIGl0IHN0YXlzIG91dCBvZiB0aGUgcHVibGljIHNpdGVtYXAuIEVhY2ggVVJMIGNhcnJpZXNcbiAgICAvLyB0aGUgcGFnZSdzIGxhc3QtY29tbWl0IGRhdGUgc28gYSBjcmF3bGVyIGNhbiBzZWUgd2hhdCBjaGFuZ2VkIHNpbmNlIGl0cyBsYXN0IHZpc2l0LlxuICAgIHRyYW5zZm9ybUl0ZW1zOiAoaXRlbXMpID0+IGl0ZW1zXG4gICAgICAuZmlsdGVyKChpdGVtKSA9PiAhaXNQcml2YXRlUm91dGUoaXRlbS51cmwpKVxuICAgICAgLm1hcCgoaXRlbSkgPT4ge1xuICAgICAgICBjb25zdCBwYWdlID0gcGFnZUZvclVybChpdGVtLnVybCk7XG4gICAgICAgIGNvbnN0IG1vZGlmaWVkID0gcGFnZSA/IGxhc3RNb2RpZmllZChwYWdlKSA6IG51bGw7XG4gICAgICAgIHJldHVybiBtb2RpZmllZCA/IHsgLi4uaXRlbSwgbGFzdG1vZDogbW9kaWZpZWQgfSA6IGl0ZW07XG4gICAgICB9KVxuICB9LFxuICBtYXJrZG93bjoge1xuICAgIG1hdGg6IHRydWUsXG4gICAgLy8gQ29sbGVjdCBlYWNoIHBhZ2UncyBoZWFkaW5ncyBpbnRvIHBhZ2UgZGF0YSwgc28gdGhlIFwiT24gdGhpcyBwYWdlXCIgcmFpbFxuICAgIC8vIGFuZCB0aGUgcmVhZGluZy1wcm9ncmVzcyBwaWxsIGNhbiBuYW1lIGFuZCBsaXN0IHRoZSBwYWdlJ3Mgc2VjdGlvbnMuXG4gICAgaGVhZGVyczogdHJ1ZVxuICB9LFxuICB2aXRlOiB7XG4gICAgc2VydmVyOiB7XG4gICAgICBhbGxvd2VkSG9zdHM6IHRydWVcbiAgICB9LFxuICAgIHBsdWdpbnM6IFtzZXJ2ZVJhd01hcmtkb3duUGx1Z2luKCksIHRhaWx3aW5kY3NzKCldLFxuICAgIC8vIFJhcmUgVUkgc2hpcHMgLnRzeCB3cml0dGVuIGZvciB0aGUgYXV0b21hdGljIEpTWCBydW50aW1lLlxuICAgIGVzYnVpbGQ6IHsganN4OiBcImF1dG9tYXRpY1wiIH1cbiAgfSxcbiAgYnVpbGRFbmQ6IGFzeW5jIChzaXRlQ29uZmlnKSA9PiB7XG4gICAgYXdhaXQgZW1pdE1hcmtkb3duRmlsZXMoc2l0ZUNvbmZpZyk7XG4gICAgYXdhaXQgZW1pdExsbXNGdWxsKHNpdGVDb25maWcpO1xuICB9LFxuICBoZWFkOiBbXG4gICAgW1wibGlua1wiLCB7IHJlbDogXCJwcmVjb25uZWN0XCIsIGhyZWY6IFwiaHR0cHM6Ly9mb250cy5nb29nbGVhcGlzLmNvbVwiIH1dLFxuICAgIFtcIm1ldGFcIiwgeyBuYW1lOiBcIm1zdmFsaWRhdGUuMDFcIiwgY29udGVudDogXCI3MzFFOUNBNjRGOTZFOTQxMEMyQTkyNTRBMjVDM0Y5OVwiIH1dLFxuICAgIFtcImxpbmtcIiwgeyByZWw6IFwicHJlY29ubmVjdFwiLCBocmVmOiBcImh0dHBzOi8vZm9udHMuZ3N0YXRpYy5jb21cIiwgY3Jvc3NvcmlnaW46IFwiXCIgfV0sXG4gICAgW1wibGlua1wiLCB7IHJlbDogXCJwcmVsb2FkXCIsIGhyZWY6IFwiL2ZvbnRzL0FjZVNhbnMtUmVndWxhci53b2ZmMlwiLCBhczogXCJmb250XCIsIHR5cGU6IFwiZm9udC93b2ZmMlwiLCBjcm9zc29yaWdpbjogXCJcIiB9XSxcbiAgICBbXCJsaW5rXCIsIHsgcmVsOiBcInN0eWxlc2hlZXRcIiwgaHJlZjogRElTUExBWV9GT05UX1VSTCB9XSxcbiAgICBbXCJsaW5rXCIsIHsgcmVsOiBcImljb25cIiwgaHJlZjogU0lURV9JQ09OIH1dLFxuICAgIFtcIm1ldGFcIiwgeyBwcm9wZXJ0eTogXCJvZzpzaXRlX25hbWVcIiwgY29udGVudDogXCJUaGUgQWNlIEJhc2UgRG9jdW1lbnRhdGlvblwiIH1dLFxuICAgIFtcIm1ldGFcIiwgeyBwcm9wZXJ0eTogXCJvZzppbWFnZVwiLCBjb250ZW50OiBTSVRFX0lDT04gfV0sXG4gICAgW1wibWV0YVwiLCB7IG5hbWU6IFwidHdpdHRlcjpjYXJkXCIsIGNvbnRlbnQ6IFwic3VtbWFyeVwiIH1dLFxuICAgIFtcIm1ldGFcIiwgeyBuYW1lOiBcInR3aXR0ZXI6aW1hZ2VcIiwgY29udGVudDogU0lURV9JQ09OIH1dXG4gIF0sXG4gIHRyYW5zZm9ybUhlYWQsXG4gIHRoZW1lQ29uZmlnOiB7XG4gICAgbG9nbzogU0lURV9JQ09OLFxuICAgIG5hdjogW1xuICAgICAgeyB0ZXh0OiBcIkhvbWVcIiwgbGluazogRE9DU19QQVRIUy5ob21lIH0sXG4gICAgICB7IHRleHQ6IFwiQWJvdXRcIiwgbGluazogRE9DU19QQVRIUy5hYm91dCB9LFxuICAgICAgeyB0ZXh0OiBcIlByb2plY3RzXCIsIGxpbms6IERPQ1NfUEFUSFMucHJvamVjdHMgfSxcbiAgICAgIHsgdGV4dDogXCJJbnRyaWRpdW0gRG9ja1wiLCBsaW5rOiBBRVJPX0RPQ0tfVVJMLCB0YXJnZXQ6IFwiX2JsYW5rXCIsIHJlbDogXCJub3JlZmVycmVyXCIgfVxuICAgIF0sXG4gICAgc2lkZWJhcjogW1xuICAgICAge1xuICAgICAgICB0ZXh0OiBcIkludHJvZHVjdGlvblwiLFxuICAgICAgICBpdGVtczogW1xuICAgICAgICAgIHsgdGV4dDogXCJBYm91dCBUaGUgQWNlIEJhc2VcIiwgbGluazogRE9DU19QQVRIUy5hYm91dCB9LFxuICAgICAgICAgIHsgdGV4dDogXCJQcm9qZWN0cyBPdmVydmlld1wiLCBsaW5rOiBET0NTX1BBVEhTLnByb2plY3RzIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogXCJUb29scyBmb3IgQUkgYXNzaXN0YW50c1wiLCBsaW5rOiBcIi9mb3ItYWktdG9vbHNcIiB9XG4gICAgICAgIF1cbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6IFwiQWNlIElEXCIsXG4gICAgICAgIGl0ZW1zOiBbXG4gICAgICAgICAgeyB0ZXh0OiBcIk92ZXJ2aWV3XCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWQgfSxcbiAgICAgICAgICB7IHRleHQ6IFwiQ2xlcmsgYW5kIGN1c3RvbSBPSURDIHByb3ZpZGVyc1wiLCBsaW5rOiBcIi9wcm9qZWN0cy9hY2UtaWQtY2xlcmtcIiB9XG4gICAgICAgIF1cbiAgICAgIH0sXG4gICAgICB7IHRleHQ6IFwiQUlEQ1wiLCBsaW5rOiBET0NTX1BBVEhTLmFpZGMgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogXCJBY2UgSUQgU0RLXCIsXG4gICAgICAgIGl0ZW1zOiBbXG4gICAgICAgICAgeyB0ZXh0OiBcIk92ZXJ2aWV3XCIsIGRvY0Zvb3RlclRleHQ6IFwiQWNlIElEIFNESyBPdmVydmlld1wiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrIH0sXG4gICAgICAgICAgeyB0ZXh0OiBcIlJlYWN0XCIsIGRvY0Zvb3RlclRleHQ6IFwiQWNlIElEIFNESyBcdTIwMTQgUmVhY3RcIiwgbGluazogRE9DU19QQVRIUy5hY2VJZFNka1JlYWN0IH0sXG4gICAgICAgICAgeyB0ZXh0OiBcIlNlcnZlciAvIFNTUlwiLCBkb2NGb290ZXJUZXh0OiBcIkFjZSBJRCBTREsgXHUyMDE0IFNlcnZlciAvIFNTUlwiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrU2VydmVyIH0sXG4gICAgICAgICAgeyB0ZXh0OiBcIkFuZHJvaWRcIiwgZG9jRm9vdGVyVGV4dDogXCJBY2UgSUQgU0RLIFx1MjAxNCBBbmRyb2lkXCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtBbmRyb2lkIH0sXG4gICAgICAgICAgeyB0ZXh0OiBcImlPU1wiLCBkb2NGb290ZXJUZXh0OiBcIkFjZSBJRCBTREsgXHUyMDE0IGlPU1wiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrSW9zIH0sXG4gICAgICAgICAgeyB0ZXh0OiBcIlB5dGhvblwiLCBkb2NGb290ZXJUZXh0OiBcIkFjZSBJRCBTREsgXHUyMDE0IFB5dGhvblwiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrUHl0aG9uIH0sXG4gICAgICAgICAgeyB0ZXh0OiBcIkdvXCIsIGRvY0Zvb3RlclRleHQ6IFwiQWNlIElEIFNESyBcdTIwMTQgR29cIiwgbGluazogRE9DU19QQVRIUy5hY2VJZFNka0dvIH0sXG4gICAgICAgICAgeyB0ZXh0OiBcIlJ1c3RcIiwgZG9jRm9vdGVyVGV4dDogXCJBY2UgSUQgU0RLIFx1MjAxNCBSdXN0XCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtSdXN0IH0sXG4gICAgICAgICAgeyB0ZXh0OiBcIkVycm9yc1wiLCBkb2NGb290ZXJUZXh0OiBcIkFjZSBJRCBTREsgXHUyMDE0IEVycm9yc1wiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrRXJyb3JzIH0sXG4gICAgICAgICAgeyB0ZXh0OiBcIk1pZ3JhdGlvblwiLCBkb2NGb290ZXJUZXh0OiBcIkFjZSBJRCBTREsgXHUyMDE0IE1pZ3JhdGlvblwiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrTWlncmF0aW9uIH0sXG4gICAgICAgICAgeyB0ZXh0OiBcIkV4YW1wbGVzXCIsIGRvY0Zvb3RlclRleHQ6IFwiQWNlIElEIFNESyBcdTIwMTQgRXhhbXBsZXNcIiwgbGluazogRE9DU19QQVRIUy5hY2VJZFNka0V4YW1wbGVzIH1cbiAgICAgICAgXVxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogXCJBY2UgSUQgQ0xJXCIsXG4gICAgICAgIGl0ZW1zOiBbXG4gICAgICAgICAgeyB0ZXh0OiBcIk92ZXJ2aWV3XCIsIGRvY0Zvb3RlclRleHQ6IFwiQWNlIElEIENMSVwiLCBsaW5rOiBET0NTX1BBVEhTLmFpZENsaSB9LFxuICAgICAgICAgIHsgdGV4dDogXCJDb21tYW5kIHJlZmVyZW5jZVwiLCBkb2NGb290ZXJUZXh0OiBcIkFjZSBJRCBDTEkgXHUyMDE0IENvbW1hbmQgcmVmZXJlbmNlXCIsIGxpbms6IERPQ1NfUEFUSFMuYWlkQ2xpQ29tbWFuZHMgfVxuICAgICAgICBdXG4gICAgICB9XG4gICAgXSxcbiAgICBzZWFyY2g6IHsgcHJvdmlkZXI6IFwibG9jYWxcIiB9LFxuICAgIG91dGxpbmU6IHsgbGV2ZWw6IFsyLCAzXSwgbGFiZWw6IFwiT24gdGhpcyBwYWdlXCIgfSxcbiAgICBzb2NpYWxMaW5rczogW1xuICAgICAgeyBpY29uOiB7IHN2ZzogQkxVRVNLWV9JQ09OIH0sIGxpbms6IEJMVUVTS1ksIGFyaWFMYWJlbDogXCJCbHVlc2t5OiBAYWNlLWJhc2UuY2NcIiB9LFxuICAgICAgeyBpY29uOiB7IHN2ZzogSU5TVEFHUkFNX0lDT04gfSwgbGluazogXCJodHRwczovL3d3dy5pbnN0YWdyYW0uY29tL3RhYi5nbC9cIiwgYXJpYUxhYmVsOiBcIkluc3RhZ3JhbTogQHRhYi5nbFwiIH0sXG4gICAgICB7IGljb246IHsgc3ZnOiBFTUFJTF9JQ09OIH0sIGxpbms6IFwibWFpbHRvOmhlbGxvQGFjZS1iYXNlLmNjXCIsIGFyaWFMYWJlbDogXCJFbWFpbDogaGVsbG9AYWNlLWJhc2UuY2NcIiB9XG4gICAgXSxcbiAgICBmb290ZXI6IHtcbiAgICAgIG1lc3NhZ2U6IFwiVGVjaG5pY2FsIGRvY3VtZW50YXRpb24gYnkgVGhlIEFjZSBCYXNlLlwiLFxuICAgICAgY29weXJpZ2h0OiBcIkNvcHlyaWdodCBcdTAwQTkgMjAyNS1wcmVzZW50IFRoZSBBY2UgQmFzZVwiXG4gICAgfVxuICB9XG59KTtcblxuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvc2NyYXRjaC93b3JrL2FjZS1kb2NzL2RvY3MvLnZpdGVwcmVzc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiL3NjcmF0Y2gvd29yay9hY2UtZG9jcy9kb2NzLy52aXRlcHJlc3Mvc29jaWFsLWljb25zLmpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9zY3JhdGNoL3dvcmsvYWNlLWRvY3MvZG9jcy8udml0ZXByZXNzL3NvY2lhbC1pY29ucy5qc1wiO2V4cG9ydCBjb25zdCBCTFVFU0tZX0lDT04gPSAnPHN2ZyB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgeG1sbnM9XCJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2Z1wiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPjxwYXRoIGZpbGw9XCJjdXJyZW50Q29sb3JcIiBkPVwiTTUuMjAyIDIuODU3QzcuOTU0IDQuOTIyIDEwLjkxMyA5LjExIDEyIDExLjM1OGMxLjA4Ny0yLjI0NyA0LjA0Ni02LjQzNiA2Ljc5OC04LjUwMUMyMC43ODMgMS4zNjYgMjQgLjIxMyAyNCAzLjg4M2MwIC43MzItLjQyIDYuMTU2LS42NjcgNy4wMzctLjg1NiAzLjA2MS0zLjk3OCAzLjg0Mi02Ljc1NSAzLjM3IDQuODU0LjgyNiA2LjA4OSAzLjU2MiAzLjQyMiA2LjI5OS01LjA2NSA1LjE5Ni03LjI4LTEuMzA0LTcuODQ3LTIuOTctLjEwNC0uMzA1LS4xNTItLjQ0OC0uMTUzLS4zMjcgMC0uMTIxLS4wNS4wMjItLjE1My4zMjctLjU2OCAxLjY2Ni0yLjc4MiA4LjE2Ni03Ljg0NyAyLjk3LTIuNjY3LTIuNzM3LTEuNDMyLTUuNDczIDMuNDIyLTYuMy0yLjc3Ny40NzMtNS44OTktLjMwOC02Ljc1NS0zLjM2OUMuNDIgMTAuMDQgMCA0LjYxNSAwIDMuODgzYzAtMy42NyAzLjIxNy0yLjUxNyA1LjIwMi0xLjAyNlwiLz48L3N2Zz4nO1xuXG5leHBvcnQgY29uc3QgSU5TVEFHUkFNX0lDT04gPSAnPHN2ZyB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgeG1sbnM9XCJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2Z1wiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPjxyZWN0IHg9XCIzXCIgeT1cIjNcIiB3aWR0aD1cIjE4XCIgaGVpZ2h0PVwiMThcIiByeD1cIjVcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjJcIi8+PGNpcmNsZSBjeD1cIjEyXCIgY3k9XCIxMlwiIHI9XCI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCJjdXJyZW50Q29sb3JcIiBzdHJva2Utd2lkdGg9XCIyXCIvPjxjaXJjbGUgY3g9XCIxNy41XCIgY3k9XCI2LjVcIiByPVwiMS4yXCIgZmlsbD1cImN1cnJlbnRDb2xvclwiLz48L3N2Zz4nO1xuZXhwb3J0IGNvbnN0IEVNQUlMX0lDT04gPSAnPHN2ZyB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgeG1sbnM9XCJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2Z1wiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPjxnIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS13aWR0aD1cIjEuNzVcIj48cGF0aCBkPVwiTTEwIDIwSDE0QzE3Ljc3MTIgMjAgMTkuNjU2OSAyMCAyMC44Mjg0IDE4LjgyODRDMjIgMTcuNjU2OSAyMiAxNS43NzEyIDIyIDEyQzIyIDguMjI4NzYgMjIgNi4zNDMxNSAyMC44Mjg0IDUuMTcxNTdDMTkuNjU2OSA0IDE3Ljc3MTIgNCAxNCA0SDEwQzYuMjI4NzYgNCA0LjM0MzE1IDQgMy4xNzE1NyA1LjE3MTU3QzIgNi4zNDMxNSAyIDguMjI4NzYgMiAxMkMyIDE1Ljc3MTIgMiAxNy42NTY5IDMuMTcxNTcgMTguODI4NEM0LjM0MzE1IDIwIDYuMjI4NzYgMjAgMTAgMjBaXCIvPjxwYXRoIGQ9XCJNNiA4TDguMTU4OSA5Ljc5OTA4QzkuOTk1NTMgMTEuMzI5NiAxMC45MTM5IDEyLjA5NDkgMTIgMTIuMDk0OUMxMy4wODYxIDEyLjA5NDkgMTQuMDA0NSAxMS4zMjk2IDE1Ljg0MTEgOS43OTkwOEwxOCA4XCIvPjwvZz48L3N2Zz4nO1xuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvc2NyYXRjaC93b3JrL2FjZS1kb2NzL2RvY3MvLnZpdGVwcmVzc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiL3NjcmF0Y2gvd29yay9hY2UtZG9jcy9kb2NzLy52aXRlcHJlc3Mvc2l0ZS1jb25zdGFudHMuanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL3NjcmF0Y2gvd29yay9hY2UtZG9jcy9kb2NzLy52aXRlcHJlc3Mvc2l0ZS1jb25zdGFudHMuanNcIjtjb25zdCBQUk9EVUNUSU9OX1NJVEUgPSBcImh0dHBzOi8vZG9jcy5hY2UtYmFzZS5jY1wiO1xuY29uc3QgdmVyY2VsUHJldmlldyA9IHByb2Nlc3MuZW52LlZFUkNFTF9VUkwgJiYgcHJvY2Vzcy5lbnYuVkVSQ0VMX0VOViAhPT0gXCJwcm9kdWN0aW9uXCJcbiAgPyBgaHR0cHM6Ly8ke3Byb2Nlc3MuZW52LlZFUkNFTF9VUkx9YFxuICA6IG51bGw7XG5jb25zdCB0cmltVHJhaWxpbmdTbGFzaGVzID0gKHZhbHVlKSA9PiBTdHJpbmcodmFsdWUgfHwgXCJcIikucmVwbGFjZSgvXFwvKyQvLCBcIlwiKTtcbmV4cG9ydCBjb25zdCBTSVRFID0gdHJpbVRyYWlsaW5nU2xhc2hlcyhwcm9jZXNzLmVudi5WSVRFUFJFU1NfU0lURSB8fCB2ZXJjZWxQcmV2aWV3IHx8IFBST0RVQ1RJT05fU0lURSk7XG5leHBvcnQgY29uc3QgT1JHID0gdHJpbVRyYWlsaW5nU2xhc2hlcyhwcm9jZXNzLmVudi5WSVRFUFJFU1NfT1JHIHx8IFwiaHR0cHM6Ly9hY2UtYmFzZS5jY1wiKTtcbmV4cG9ydCBjb25zdCBCTFVFU0tZID0gcHJvY2Vzcy5lbnYuVklURVBSRVNTX0JMVUVTS1kgfHwgXCJodHRwczovL2Jza3kuYXBwL3Byb2ZpbGUvYWNlLWJhc2UuY2NcIjtcbmV4cG9ydCBjb25zdCBBRVJPX0RPQ0tfVVJMID0gcHJvY2Vzcy5lbnYuVklURVBSRVNTX0FFUk9fRE9DS19VUkwgfHwgXCJodHRwczovL2ludHJpZGl1bS5jb20vZC90YWJnbFwiO1xuZXhwb3J0IGNvbnN0IExBTkdVQUdFID0gXCJlbi1VU1wiO1xuZXhwb3J0IGNvbnN0IFJPQk9UUyA9IFwiaW5kZXgsZm9sbG93LG1heC1pbWFnZS1wcmV2aWV3OmxhcmdlLG1heC1zbmlwcGV0Oi0xLG1heC12aWRlby1wcmV2aWV3Oi0xXCI7XG5leHBvcnQgY29uc3QgU0lURV9JQ09OID0gYCR7U0lURX0vaWNvbi5wbmdgO1xuLyoqIFJvdXRlcyB1bmRlciAvYWRtaW4gKHRoZSBuZXdzIHBhbmVsKSBhcmUgcHJpdmF0ZSBhbmQgc3RheSBvdXQgb2YgdGhlIHNpdGVtYXAuICovXG5leHBvcnQgZnVuY3Rpb24gaXNQcml2YXRlUm91dGUodXJsKSB7XG4gIHJldHVybiAvKF58XFwvKWFkbWluKFxcL3wkKS8udGVzdChTdHJpbmcodXJsIHx8IFwiXCIpKTtcbn1cblxuZXhwb3J0IGNvbnN0IERPQ1NfUEFUSFMgPSBPYmplY3QuZnJlZXplKHtcbiAgaG9tZTogXCIvXCIsIGFib3V0OiBcIi9hYm91dFwiLCBwcm9qZWN0czogXCIvcHJvamVjdHNcIixcbiAgYWlkYzogXCIvcHJvamVjdHMvYWlkY1wiLFxuICBhY2VJZDogXCIvcHJvamVjdHMvYWNlLWlkXCIsXG4gIGFjZUlkU2RrOiBcIi9wcm9qZWN0cy9hY2UtaWQtc2RrXCIsXG4gIGFjZUlkU2RrUmVhY3Q6IFwiL3Byb2plY3RzL2FjZS1pZC1zZGstcmVhY3RcIixcbiAgYWNlSWRTZGtTZXJ2ZXI6IFwiL3Byb2plY3RzL2FjZS1pZC1zZGstc2VydmVyXCIsXG4gIGFjZUlkU2RrQW5kcm9pZDogXCIvcHJvamVjdHMvYWNlLWlkLXNkay1hbmRyb2lkXCIsXG4gIGFjZUlkU2RrRXJyb3JzOiBcIi9wcm9qZWN0cy9hY2UtaWQtc2RrLWVycm9yc1wiLFxuICBhY2VJZFNka01pZ3JhdGlvbjogXCIvcHJvamVjdHMvYWNlLWlkLXNkay1taWdyYXRpb25cIixcbiAgYWNlSWRTZGtFeGFtcGxlczogXCIvcHJvamVjdHMvYWNlLWlkLXNkay1leGFtcGxlc1wiLFxuICBhY2VJZFNka1B5dGhvbjogXCIvcHJvamVjdHMvYWNlLWlkLXNkay1weXRob25cIixcbiAgYWNlSWRTZGtHbzogXCIvcHJvamVjdHMvYWNlLWlkLXNkay1nb1wiLFxuICBhY2VJZFNka1J1c3Q6IFwiL3Byb2plY3RzL2FjZS1pZC1zZGstcnVzdFwiLFxuICBhY2VJZFNka0RhcnQ6IFwiL3Byb2plY3RzL2FjZS1pZC1zZGstZGFydFwiLFxuICBhY2VJZFNka0ZsdXR0ZXI6IFwiL3Byb2plY3RzL2FjZS1pZC1zZGstZmx1dHRlclwiLFxuICBhY2VJZFNka1BocDogXCIvcHJvamVjdHMvYWNlLWlkLXNkay1waHBcIixcbiAgYWNlSWRTZGtJb3M6IFwiL3Byb2plY3RzL2FjZS1pZC1zZGstaW9zXCIsXG4gIGFpZENsaTogXCIvcHJvamVjdHMvYWlkLWNsaVwiLFxuICBhaWRDbGlDb21tYW5kczogXCIvcHJvamVjdHMvYWlkLWNsaS1jb21tYW5kc1wiXG59KTtcbmV4cG9ydCBjb25zdCBQUk9KRUNUUyA9IE9iamVjdC5mcmVlemUoW1xuICB7XG4gICAgbmFtZTogXCJBY2UgSURcIiwgdXJsOiBcImh0dHBzOi8vaWRlbnRpdHkuYWNlLWJhc2UuY2MvXCIsIG92ZXJ2aWV3UGF0aDogRE9DU19QQVRIUy5hY2VJZCxcbiAgICBpdGVtczogW3sgdGV4dDogXCJPdmVydmlld1wiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkIH1dXG4gIH0sXG4gIHtcbiAgICBuYW1lOiBcIkFJRENcIiwgdXJsOiBcImh0dHBzOi8vY29uc29sZS5hY2UtYmFzZS5jYy9cIiwgb3ZlcnZpZXdQYXRoOiBET0NTX1BBVEhTLmFpZGMsXG4gICAgaXRlbXM6IFt7IHRleHQ6IFwiT3ZlcnZpZXdcIiwgbGluazogRE9DU19QQVRIUy5haWRjIH1dXG4gIH0sXG4gIHtcbiAgICBuYW1lOiBcIkFjZSBJRCBTREtcIiwgdXJsOiBcImh0dHBzOi8vZ2l0aHViLmNvbS90YWItZ2wvYWlkLXNka1wiLCBvdmVydmlld1BhdGg6IERPQ1NfUEFUSFMuYWNlSWRTZGssXG4gICAgaXRlbXM6IFtcbiAgICAgIHsgdGV4dDogXCJPdmVydmlld1wiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrIH0sXG4gICAgICB7IHRleHQ6IFwiUmVhY3RcIiwgbGluazogRE9DU19QQVRIUy5hY2VJZFNka1JlYWN0IH0sXG4gICAgICB7IHRleHQ6IFwiU2VydmVyIC8gU1NSXCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtTZXJ2ZXIgfSxcbiAgICAgIHsgdGV4dDogXCJBbmRyb2lkXCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtBbmRyb2lkIH0sXG4gICAgICB7IHRleHQ6IFwiaU9TXCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtJb3MgfSxcbiAgICAgIHsgdGV4dDogXCJQeXRob25cIiwgbGluazogRE9DU19QQVRIUy5hY2VJZFNka1B5dGhvbiB9LFxuICAgICAgeyB0ZXh0OiBcIkdvXCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtHbyB9LFxuICAgICAgeyB0ZXh0OiBcIlJ1c3RcIiwgbGluazogRE9DU19QQVRIUy5hY2VJZFNka1J1c3QgfSxcbiAgICAgIHsgdGV4dDogXCJEYXJ0XCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtEYXJ0IH0sXG4gICAgICB7IHRleHQ6IFwiRmx1dHRlclwiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrRmx1dHRlciB9LFxuICAgICAgeyB0ZXh0OiBcIlBIUFwiLCBsaW5rOiBET0NTX1BBVEhTLmFjZUlkU2RrUGhwIH0sXG4gICAgICB7IHRleHQ6IFwiRXJyb3JzXCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtFcnJvcnMgfSxcbiAgICAgIHsgdGV4dDogXCJNaWdyYXRpb25cIiwgbGluazogRE9DU19QQVRIUy5hY2VJZFNka01pZ3JhdGlvbiB9LFxuICAgICAgeyB0ZXh0OiBcIkV4YW1wbGVzXCIsIGxpbms6IERPQ1NfUEFUSFMuYWNlSWRTZGtFeGFtcGxlcyB9XG4gICAgXVxuICB9LFxuICB7XG4gICAgbmFtZTogXCJBY2UgSUQgQ0xJXCIsIHVybDogXCJodHRwczovL2dpdGh1Yi5jb20vdGFiLWdsL2FpZC1jbGlcIiwgb3ZlcnZpZXdQYXRoOiBET0NTX1BBVEhTLmFpZENsaSxcbiAgICBpdGVtczogW1xuICAgICAgeyB0ZXh0OiBcIk92ZXJ2aWV3XCIsIGxpbms6IERPQ1NfUEFUSFMuYWlkQ2xpIH0sXG4gICAgICB7IHRleHQ6IFwiQ29tbWFuZCByZWZlcmVuY2VcIiwgbGluazogRE9DU19QQVRIUy5haWRDbGlDb21tYW5kcyB9XG4gICAgXVxuICB9XG5dKTtcbmV4cG9ydCBjb25zdCBESVNQTEFZX0ZPTlRfVVJMID0gcHJvY2Vzcy5lbnYuVklURVBSRVNTX0RJU1BMQVlfRk9OVF9VUkwgfHwgXCJodHRwczovL2ZvbnRzLmdvb2dsZWFwaXMuY29tL2NzczI/ZmFtaWx5PUluc3RydW1lbnQrU2VyaWY6aXRhbEAwOzEmZGlzcGxheT1zd2FwXCI7XG4iLCAiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIi9zY3JhdGNoL3dvcmsvYWNlLWRvY3MvZG9jcy8udml0ZXByZXNzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCIvc2NyYXRjaC93b3JrL2FjZS1kb2NzL2RvY3MvLnZpdGVwcmVzcy9zZW8tZGF0YS5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vc2NyYXRjaC93b3JrL2FjZS1kb2NzL2RvY3MvLnZpdGVwcmVzcy9zZW8tZGF0YS5qc1wiO2ltcG9ydCB7IGV4ZWNGaWxlU3luYyB9IGZyb20gXCJub2RlOmNoaWxkX3Byb2Nlc3NcIjtcbmltcG9ydCB7IHJlYWRGaWxlU3luYyB9IGZyb20gXCJub2RlOmZzXCI7XG5pbXBvcnQgeyBmaWxlVVJMVG9QYXRoIH0gZnJvbSBcIm5vZGU6dXJsXCI7XG5pbXBvcnQgcGF0aCBmcm9tIFwibm9kZTpwYXRoXCI7XG5cbmNvbnN0IERPQ1NfRElSID0gZmlsZVVSTFRvUGF0aChuZXcgVVJMKFwiLi5cIiwgaW1wb3J0Lm1ldGEudXJsKSk7XG5jb25zdCBSRVBPX0RJUiA9IHBhdGgucmVzb2x2ZShET0NTX0RJUiwgXCIuLlwiKTtcblxuZnVuY3Rpb24gcGxhaW4obWFya2Rvd24pIHtcbiAgcmV0dXJuIG1hcmtkb3duXG4gICAgLnJlcGxhY2UoL2BgYFtcXHNcXFNdKj9gYGAvZywgXCIgXCIpXG4gICAgLnJlcGxhY2UoLyFcXFtbXlxcXV0qXFxdXFwoW14pXSpcXCkvZywgXCIgXCIpXG4gICAgLnJlcGxhY2UoL1xcWyhbXlxcXV0rKVxcXVxcKFteKV0qXFwpL2csIFwiJDFcIilcbiAgICAucmVwbGFjZSgvYChbXmBdKylgL2csIFwiJDFcIilcbiAgICAucmVwbGFjZSgvXFwqXFwqKFteKl0rKVxcKlxcKi9nLCBcIiQxXCIpXG4gICAgLnJlcGxhY2UoL1xcKihbXipdKylcXCovZywgXCIkMVwiKVxuICAgIC5yZXBsYWNlKC88W14+XSs+L2csIFwiIFwiKVxuICAgIC5yZXBsYWNlKC9eXFxzKlstKl1cXHMrL2dtLCBcIlwiKVxuICAgIC5yZXBsYWNlKC9cXHMrL2csIFwiIFwiKVxuICAgIC50cmltKCk7XG59XG5cbi8qKlxuICogRXh0cmFjdHMgcXVlc3Rpb24vYW5zd2VyIHBhaXJzIGZyb20gYSBwYWdlJ3MgRkFRIHNlY3Rpb246IGFuIEgyIHdob3NlIHRleHRcbiAqIG1lbnRpb25zIEZBUXMgb3IgY29tbW9uIHF1ZXN0aW9ucywgd2l0aCBlYWNoIEgzIGFzIGEgcXVlc3Rpb24gYW5kIHRoZSB0ZXh0XG4gKiB1cCB0byB0aGUgbmV4dCBoZWFkaW5nIGFzIGl0cyBhbnN3ZXIuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBleHRyYWN0RmFxKG1hcmtkb3duLCB7IG1heEFuc3dlciA9IDYwMCB9ID0ge30pIHtcbiAgY29uc3QgbGluZXMgPSBtYXJrZG93bi5zcGxpdCgvXFxyP1xcbi8pO1xuICBjb25zdCBmYXFTdGFydCA9IGxpbmVzLmZpbmRJbmRleCgobGluZSkgPT4gL14jI1xccysuKihmcmVxdWVudGx5IGFza2VkfGNvbW1vbiBxdWVzdGlvbnN8ZmFxKS9pLnRlc3QobGluZSkpO1xuICBpZiAoZmFxU3RhcnQgPT09IC0xKSByZXR1cm4gW107XG4gIGNvbnN0IHBhaXJzID0gW107XG4gIGxldCBxdWVzdGlvbiA9IG51bGw7XG4gIGxldCBhbnN3ZXIgPSBbXTtcbiAgY29uc3QgZmx1c2ggPSAoKSA9PiB7XG4gICAgaWYgKHF1ZXN0aW9uICYmIGFuc3dlci5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IHRleHQgPSBwbGFpbihhbnN3ZXIuam9pbihcIlxcblwiKSkuc2xpY2UoMCwgbWF4QW5zd2VyKTtcbiAgICAgIGlmICh0ZXh0KSBwYWlycy5wdXNoKHsgcXVlc3Rpb246IHBsYWluKHF1ZXN0aW9uKSwgYW5zd2VyOiB0ZXh0IH0pO1xuICAgIH1cbiAgICBxdWVzdGlvbiA9IG51bGw7XG4gICAgYW5zd2VyID0gW107XG4gIH07XG4gIGZvciAoY29uc3QgbGluZSBvZiBsaW5lcy5zbGljZShmYXFTdGFydCArIDEpKSB7XG4gICAgaWYgKC9eIyNcXHMvLnRlc3QobGluZSkpIGJyZWFrO1xuICAgIGNvbnN0IGgzID0gbGluZS5tYXRjaCgvXiMjI1xccysoLispJC8pO1xuICAgIGlmIChoMykge1xuICAgICAgZmx1c2goKTtcbiAgICAgIHF1ZXN0aW9uID0gaDNbMV07XG4gICAgfSBlbHNlIGlmIChxdWVzdGlvbikge1xuICAgICAgYW5zd2VyLnB1c2gobGluZSk7XG4gICAgfVxuICB9XG4gIGZsdXNoKCk7XG4gIHJldHVybiBwYWlycztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlYWRQYWdlU291cmNlKHBhZ2UpIHtcbiAgdHJ5IHtcbiAgICByZXR1cm4gcmVhZEZpbGVTeW5jKHBhdGguam9pbihET0NTX0RJUiwgcGFnZSksIFwidXRmOFwiKTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIFwiXCI7XG4gIH1cbn1cblxuLyoqIElTTyBkYXRlIG9mIHRoZSBsYXN0IGNvbW1pdCB0aGF0IHRvdWNoZWQgdGhlIHBhZ2UsIG9yIG51bGwgb3V0c2lkZSBhIGdpdCBjaGVja291dC4gKi9cbmV4cG9ydCBmdW5jdGlvbiBsYXN0TW9kaWZpZWQocGFnZSkge1xuICB0cnkge1xuICAgIGNvbnN0IG91dCA9IGV4ZWNGaWxlU3luYyhcImdpdFwiLCBbXCJsb2dcIiwgXCItMVwiLCBcIi0tZm9ybWF0PSVjSVwiLCBcIi0tXCIsIHBhdGguam9pbihcImRvY3NcIiwgcGFnZSldLCB7XG4gICAgICBjd2Q6IFJFUE9fRElSLFxuICAgICAgc3RkaW86IFtcImlnbm9yZVwiLCBcInBpcGVcIiwgXCJpZ25vcmVcIl0sXG4gICAgICBlbmNvZGluZzogXCJ1dGY4XCJcbiAgICB9KS50cmltKCk7XG4gICAgcmV0dXJuIG91dCB8fCBudWxsO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxufVxuXG4vKiogSVNPIGRhdGUgb2YgdGhlIGNvbW1pdCB0aGF0IGZpcnN0IGFkZGVkIHRoZSBwYWdlLCBvciBudWxsIHdoZW4gZ2l0IGNhbm5vdCBzYXkuICovXG5leHBvcnQgZnVuY3Rpb24gZmlyc3RQdWJsaXNoZWQocGFnZSkge1xuICB0cnkge1xuICAgIGNvbnN0IG91dCA9IGV4ZWNGaWxlU3luYyhcImdpdFwiLCBbXCJsb2dcIiwgXCItLWRpZmYtZmlsdGVyPUFcIiwgXCItLWZvcm1hdD0lY0lcIiwgXCItLVwiLCBwYXRoLmpvaW4oXCJkb2NzXCIsIHBhZ2UpXSwge1xuICAgICAgY3dkOiBSRVBPX0RJUixcbiAgICAgIHN0ZGlvOiBbXCJpZ25vcmVcIiwgXCJwaXBlXCIsIFwiaWdub3JlXCJdLFxuICAgICAgZW5jb2Rpbmc6IFwidXRmOFwiXG4gICAgfSkudHJpbSgpO1xuICAgIGlmICghb3V0KSByZXR1cm4gbnVsbDtcbiAgICAvLyBOZXdlc3QgZmlyc3Q7IHRoZSBsYXN0IGxpbmUgaXMgd2hlbiB0aGUgcGFnZSB3YXMgYWRkZWQuXG4gICAgcmV0dXJuIG91dC5zcGxpdCgvXFxyP1xcbi8pLmZpbHRlcihCb29sZWFuKS5wb3AoKSB8fCBudWxsO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxufVxuXG4vKiogVGhlIE1hcmtkb3duIHNvdXJjZSBiZWhpbmQgYSBzaXRlbWFwIFVSTCAoZnVsbCBVUkwgb3IgcGF0aCksIG9yIG51bGwuICovXG5leHBvcnQgZnVuY3Rpb24gcGFnZUZvclVybCh1cmwpIHtcbiAgbGV0IHBhdGhuYW1lID0gU3RyaW5nKHVybCB8fCBcIlwiKTtcbiAgaWYgKC9eaHR0cHM/OlxcL1xcLy9pLnRlc3QocGF0aG5hbWUpKSB7XG4gICAgdHJ5IHtcbiAgICAgIHBhdGhuYW1lID0gbmV3IFVSTChwYXRobmFtZSkucGF0aG5hbWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cbiAgcGF0aG5hbWUgPSBwYXRobmFtZS5yZXBsYWNlKC9eXFwvK3xcXC8rJC9nLCBcIlwiKTtcbiAgaWYgKCFwYXRobmFtZSkgcmV0dXJuIFwiaW5kZXgubWRcIjtcbiAgcmV0dXJuIGAke3BhdGhuYW1lfS5tZGA7XG59XG4iLCAiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIi9zY3JhdGNoL3dvcmsvYWNlLWRvY3MvZG9jcy8udml0ZXByZXNzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCIvc2NyYXRjaC93b3JrL2FjZS1kb2NzL2RvY3MvLnZpdGVwcmVzcy9zZW8uanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL3NjcmF0Y2gvd29yay9hY2UtZG9jcy9kb2NzLy52aXRlcHJlc3Mvc2VvLmpzXCI7aW1wb3J0IHsgQkxVRVNLWSwgTEFOR1VBR0UsIE9SRywgUFJPSkVDVFMsIFJPQk9UUywgU0lURSwgU0lURV9JQ09OIH0gZnJvbSBcIi4vc2l0ZS1jb25zdGFudHMuanNcIjtcbmltcG9ydCB7IGV4dHJhY3RGYXEsIGZpcnN0UHVibGlzaGVkLCBsYXN0TW9kaWZpZWQsIHJlYWRQYWdlU291cmNlIH0gZnJvbSBcIi4vc2VvLWRhdGEuanNcIjtcblxuZnVuY3Rpb24gc2VyaWFsaXplSlNPTkZvckhUTUwodmFsdWUpIHtcbiAgcmV0dXJuIEpTT04uc3RyaW5naWZ5KHZhbHVlKVxuICAgIC5yZXBsYWNlKC88L2csIFwiXFxcXHUwMDNjXCIpXG4gICAgLnJlcGxhY2UoLz4vZywgXCJcXFxcdTAwM2VcIilcbiAgICAucmVwbGFjZSgvJi9nLCBcIlxcXFx1MDAyNlwiKTtcbn1cblxuLyoqIEJ1aWxkIGNhbm9uaWNhbCwgc29jaWFsLCBhbmQgc3RydWN0dXJlZC1kYXRhIG1ldGFkYXRhIGZvciBhIFZpdGVQcmVzcyBwYWdlLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHRyYW5zZm9ybUhlYWQoeyBwYWdlLCB0aXRsZSwgZGVzY3JpcHRpb24gfSkge1xuICBpZiAocGFnZSA9PT0gXCI0MDQubWRcIikgcmV0dXJuIFtbXCJtZXRhXCIsIHsgbmFtZTogXCJyb2JvdHNcIiwgY29udGVudDogXCJub2luZGV4LGZvbGxvd1wiIH1dXTtcbiAgLy8gVGhlIC9hZG1pbiBwYW5lbCBpcyBhIHByaXZhdGUgdG9vbCwgbm90IGEgZG9jdW1lbnRhdGlvbiBwYWdlOiBrZWVwIGl0IG91dFxuICAvLyBvZiBzZWFyY2ggcmVzdWx0cyBhbmQgZ2l2ZSBpdCBubyBjYW5vbmljYWwgVVJMIG9yIHN0cnVjdHVyZWQgZGF0YS5cbiAgaWYgKHBhZ2Uuc3RhcnRzV2l0aChcImFkbWluL1wiKSkgcmV0dXJuIFtbXCJtZXRhXCIsIHsgbmFtZTogXCJyb2JvdHNcIiwgY29udGVudDogXCJub2luZGV4LG5vZm9sbG93XCIgfV1dO1xuXG4gIGNvbnN0IGNsZWFuUGFnZSA9IHBhZ2UgPT09IFwiaW5kZXgubWRcIlxuICAgID8gXCJcIlxuICAgIDogcGFnZS5yZXBsYWNlKC9cXC5tZCQvLCBcIlwiKS5yZXBsYWNlKC9cXC9pbmRleCQvLCBcIlwiKTtcbiAgY29uc3QgY2Fub25pY2FsID0gY2xlYW5QYWdlID8gYCR7U0lURX0vJHtjbGVhblBhZ2V9YCA6IGAke1NJVEV9L2A7XG5cbiAgLy8gUHJvamVjdCBtZXRhZGF0YSB1c2VzIG92ZXJ2aWV3UGF0aC9pdGVtcywgbm90IGEgcGFnZXMgYXJyYXkuXG4gIC8vIEtlZXAgdGhlIG9wdGlvbmFsIHBhZ2VzIGNoZWNrIGZvciBjb21wYXRpYmlsaXR5IHdpdGggb2xkZXIgbWV0YWRhdGEgZW50cmllcy5cbiAgY29uc3QgcHJvamVjdCA9IFBST0pFQ1RTLmZpbmQoKGNhbmRpZGF0ZSkgPT5cbiAgICBjYW5kaWRhdGUucGFnZXM/LmluY2x1ZGVzKHBhZ2UpIHx8XG4gICAgY2FuZGlkYXRlLm92ZXJ2aWV3UGF0aD8ucmVwbGFjZSgvXlxcLyt8XFwvKyQvZywgXCJcIikgPT09IGNsZWFuUGFnZVxuICApO1xuXG4gIGNvbnN0IG1vZGlmaWVkID0gcGFnZSA9PT0gXCJpbmRleC5tZFwiID8gbnVsbCA6IGxhc3RNb2RpZmllZChwYWdlKTtcbiAgY29uc3QgcHVibGlzaGVkID0gcGFnZSA9PT0gXCJpbmRleC5tZFwiID8gbnVsbCA6IGZpcnN0UHVibGlzaGVkKHBhZ2UpO1xuXG4gIGNvbnN0IGdyYXBoID0gW1xuICAgIHtcbiAgICAgIFwiQHR5cGVcIjogXCJPcmdhbml6YXRpb25cIixcbiAgICAgIFwiQGlkXCI6IGAke09SR30vI29yZ2FuaXphdGlvbmAsXG4gICAgICBuYW1lOiBcIlRoZSBBY2UgQmFzZVwiLFxuICAgICAgYWx0ZXJuYXRlTmFtZTogW1wiQWNlIEJhc2VcIiwgXCJUQUJcIl0sXG4gICAgICB1cmw6IE9SRyArIFwiL1wiLFxuICAgICAgZGVzY3JpcHRpb246IFwiVGhlIEFjZSBCYXNlIGlzIGFuIGluZGVwZW5kZW50IHRlY2hub2xvZ3kgb3JnYW5pemF0aW9uIGxhdW5jaGVkIDMxIEp1bHkgMjAyNSBhbmQgYmFzZWQgaW4gSW5kaWEuIEl0IGJ1aWxkcyBBY2UgSUQsIEFJREMsIHRoZSBBY2UgSUQgU0RLIGFuZCBDTEksIGFuZCBUeXBhY2UuIEl0IGlzIHNlbGYtZnVuZGVkIGFuZCBub3QgeWV0IGEgcmVnaXN0ZXJlZCBlbnRpdHkuXCIsXG4gICAgICBmb3VuZGluZ0RhdGU6IFwiMjAyNS0wNy0zMVwiLFxuICAgICAgbG9nbzogU0lURV9JQ09OLFxuICAgICAgYWRkcmVzczoge1xuICAgICAgICBcIkB0eXBlXCI6IFwiUG9zdGFsQWRkcmVzc1wiLFxuICAgICAgICBhZGRyZXNzQ291bnRyeTogXCJJTlwiXG4gICAgICB9LFxuICAgICAga25vd3NBYm91dDogW1xuICAgICAgICBcIk9wZW5JRCBDb25uZWN0XCIsXG4gICAgICAgIFwiT0F1dGggMi4wXCIsXG4gICAgICAgIFwiaWRlbnRpdHkgYW5kIGFjY2VzcyBtYW5hZ2VtZW50XCIsXG4gICAgICAgIFwicGFzc2tleXMgYW5kIG11bHRpLWZhY3RvciBhdXRoZW50aWNhdGlvblwiLFxuICAgICAgICBcImRldmVsb3BlciB0b29saW5nXCIsXG4gICAgICAgIFwic29mdHdhcmUgZGV2ZWxvcG1lbnQga2l0c1wiLFxuICAgICAgICBcImNvbW1hbmQtbGluZSBkZXZlbG9wZXIgdG9vbHNcIixcbiAgICAgICAgXCJ3ZWIgdHlwb2dyYXBoeSBhbmQgZm9udCBkZWxpdmVyeVwiXG4gICAgICBdLFxuICAgICAgc2FtZUFzOiBbQkxVRVNLWSwgXCJodHRwczovL2dpdGh1Yi5jb20vdGFiLWdsXCIsIFwiaHR0cHM6Ly9pbnN0YWdyYW0uY29tL3RhYi5nbFwiXSxcbiAgICAgIGNvbnRhY3RQb2ludDoge1xuICAgICAgICBcIkB0eXBlXCI6IFwiQ29udGFjdFBvaW50XCIsXG4gICAgICAgIGNvbnRhY3RUeXBlOiBcImdlbmVyYWwgZW5xdWlyaWVzXCIsXG4gICAgICAgIGVtYWlsOiBcImhlbGxvQGFjZS1iYXNlLmNjXCIsXG4gICAgICAgIGF2YWlsYWJsZUxhbmd1YWdlOiBcIkVuZ2xpc2hcIlxuICAgICAgfSxcbiAgICAgIGZvdW5kZXI6IHtcbiAgICAgICAgXCJAdHlwZVwiOiBcIlBlcnNvblwiLFxuICAgICAgICBuYW1lOiBcIllhc2ggR3VwdGFcIixcbiAgICAgICAgYWx0ZXJuYXRlTmFtZTogXCJBY2UgWWFzaFwiLFxuICAgICAgICB1cmw6IFwiaHR0cHM6Ly9naXRodWIuY29tL2FjZXlhc2gtZGV2XCJcbiAgICAgIH1cbiAgICB9LFxuICAgIHtcbiAgICAgIFwiQHR5cGVcIjogXCJXZWJTaXRlXCIsXG4gICAgICBcIkBpZFwiOiBgJHtTSVRFfS8jd2Vic2l0ZWAsXG4gICAgICBuYW1lOiBcIlRoZSBBY2UgQmFzZSBEb2N1bWVudGF0aW9uXCIsXG4gICAgICB1cmw6IGAke1NJVEV9L2AsXG4gICAgICBwdWJsaXNoZXI6IHsgXCJAaWRcIjogYCR7T1JHfS8jb3JnYW5pemF0aW9uYCB9LFxuICAgICAgaW5MYW5ndWFnZTogTEFOR1VBR0VcbiAgICB9LFxuICAgIHtcbiAgICAgIFwiQHR5cGVcIjogXCJXZWJQYWdlXCIsXG4gICAgICBcIkBpZFwiOiBgJHtjYW5vbmljYWx9I3dlYnBhZ2VgLFxuICAgICAgdXJsOiBjYW5vbmljYWwsXG4gICAgICBuYW1lOiB0aXRsZSxcbiAgICAgIGRlc2NyaXB0aW9uLFxuICAgICAgaXNQYXJ0T2Y6IHsgXCJAaWRcIjogYCR7U0lURX0vI3dlYnNpdGVgIH0sXG4gICAgICBwdWJsaXNoZXI6IHsgXCJAaWRcIjogYCR7T1JHfS8jb3JnYW5pemF0aW9uYCB9LFxuICAgICAgLi4uKHByb2plY3QgPyB7IG1haW5FbnRpdHk6IHsgXCJAaWRcIjogYCR7Y2Fub25pY2FsfSNzb2Z0d2FyZWAgfSB9IDoge30pLFxuICAgICAgaW5MYW5ndWFnZTogTEFOR1VBR0UsXG4gICAgICAuLi4obW9kaWZpZWQgPyB7IGRhdGVNb2RpZmllZDogbW9kaWZpZWQgfSA6IHt9KVxuICAgIH1cbiAgXTtcblxuICBpZiAocHJvamVjdCkge1xuICAgIGNvbnN0IGlzQWlkYyA9IHByb2plY3QubmFtZSA9PT0gXCJBSURDXCI7XG4gICAgZ3JhcGgucHVzaCh7XG4gICAgICBcIkB0eXBlXCI6IFwiU29mdHdhcmVBcHBsaWNhdGlvblwiLFxuICAgICAgXCJAaWRcIjogYCR7Y2Fub25pY2FsfSNzb2Z0d2FyZWAsXG4gICAgICBuYW1lOiBwcm9qZWN0Lm5hbWUsXG4gICAgICBhcHBsaWNhdGlvbkNhdGVnb3J5OiBcIkRldmVsb3BlckFwcGxpY2F0aW9uXCIsXG4gICAgICB1cmw6IHByb2plY3QudXJsLFxuICAgICAgZG9jdW1lbnRhdGlvbjogY2Fub25pY2FsLFxuICAgICAgcHJvdmlkZXI6IHsgXCJAaWRcIjogYCR7T1JHfS8jb3JnYW5pemF0aW9uYCB9LFxuICAgICAgLi4uKGlzQWlkYyA/IHtcbiAgICAgICAgYXBwbGljYXRpb25TdWJDYXRlZ29yeTogXCJPQXV0aCAyLjAgYW5kIE9wZW5JRCBDb25uZWN0IGRldmVsb3BlciBjb25zb2xlXCIsXG4gICAgICAgIG9wZXJhdGluZ1N5c3RlbTogXCJXZWIgYnJvd3NlclwiLFxuICAgICAgICBhdWRpZW5jZTogeyBcIkB0eXBlXCI6IFwiQXVkaWVuY2VcIiwgYXVkaWVuY2VUeXBlOiBcIkFwcGxpY2F0aW9uIGRldmVsb3BlcnNcIiB9LFxuICAgICAgICBmZWF0dXJlTGlzdDogW1xuICAgICAgICAgIFwiUmVnaXN0ZXIgYW5kIG1hbmFnZSBBY2UgSUQgYXBwbGljYXRpb25zXCIsXG4gICAgICAgICAgXCJDb25maWd1cmUgT0F1dGggMi4wIGFuZCBPcGVuSUQgQ29ubmVjdCBjbGllbnQgc2V0dGluZ3NcIixcbiAgICAgICAgICBcIk1hbmFnZSBzaWduLWluIGFuZCBwb3N0LWxvZ291dCByZWRpcmVjdCBVUklzXCIsXG4gICAgICAgICAgXCJDb25maWd1cmUgcmVxdWVzdGVkIGlkZW50aXR5IHNjb3Blc1wiLFxuICAgICAgICAgIFwiTWFuYWdlIGFwcGxpY2F0aW9uIGNyZWRlbnRpYWxzIGFuZCBicmFuZGluZ1wiLFxuICAgICAgICAgIFwiUmV2aWV3IGFwcGxpY2F0aW9uIGFjdGl2aXR5IGFuZCBvcGVyYXRpb25hbCBoZWFsdGhcIlxuICAgICAgICBdXG4gICAgICB9IDoge30pXG4gICAgfSk7XG4gIH1cblxuICBpZiAocGFnZSAhPT0gXCJpbmRleC5tZFwiKSB7XG4gICAgZ3JhcGgucHVzaCh7XG4gICAgICBcIkB0eXBlXCI6IFwiVGVjaEFydGljbGVcIixcbiAgICAgIFwiQGlkXCI6IGAke2Nhbm9uaWNhbH0jYXJ0aWNsZWAsXG4gICAgICBoZWFkbGluZTogdGl0bGUsXG4gICAgICBkZXNjcmlwdGlvbixcbiAgICAgIHVybDogY2Fub25pY2FsLFxuICAgICAgYXV0aG9yOiB7IFwiQHR5cGVcIjogXCJQZXJzb25cIiwgbmFtZTogXCJZYXNoIEd1cHRhXCIsIGFsdGVybmF0ZU5hbWU6IFwiQWNlIFlhc2hcIiwgdXJsOiBcImh0dHBzOi8vZ2l0aHViLmNvbS9hY2V5YXNoLWRldlwiIH0sXG4gICAgICBwdWJsaXNoZXI6IHsgXCJAaWRcIjogYCR7T1JHfS8jb3JnYW5pemF0aW9uYCB9LFxuICAgICAgbWFpbkVudGl0eU9mUGFnZTogeyBcIkBpZFwiOiBgJHtjYW5vbmljYWx9I3dlYnBhZ2VgIH0sXG4gICAgICBpbkxhbmd1YWdlOiBMQU5HVUFHRSxcbiAgICAgIC4uLihwdWJsaXNoZWQgPyB7IGRhdGVQdWJsaXNoZWQ6IHB1Ymxpc2hlZCB9IDoge30pLFxuICAgICAgLi4uKG1vZGlmaWVkID8geyBkYXRlTW9kaWZpZWQ6IG1vZGlmaWVkIH0gOiB7fSlcbiAgICB9KTtcbiAgfVxuXG4gIGNvbnN0IGZhcSA9IGV4dHJhY3RGYXEocmVhZFBhZ2VTb3VyY2UocGFnZSkpO1xuICBpZiAoZmFxLmxlbmd0aCkge1xuICAgIGdyYXBoLnB1c2goe1xuICAgICAgXCJAdHlwZVwiOiBcIkZBUVBhZ2VcIixcbiAgICAgIFwiQGlkXCI6IGAke2Nhbm9uaWNhbH0jZmFxYCxcbiAgICAgIHVybDogY2Fub25pY2FsLFxuICAgICAgaW5MYW5ndWFnZTogTEFOR1VBR0UsXG4gICAgICBtYWluRW50aXR5OiBmYXEubWFwKChpdGVtKSA9PiAoe1xuICAgICAgICBcIkB0eXBlXCI6IFwiUXVlc3Rpb25cIixcbiAgICAgICAgbmFtZTogaXRlbS5xdWVzdGlvbixcbiAgICAgICAgYWNjZXB0ZWRBbnN3ZXI6IHsgXCJAdHlwZVwiOiBcIkFuc3dlclwiLCB0ZXh0OiBpdGVtLmFuc3dlciB9XG4gICAgICB9KSlcbiAgICB9KTtcbiAgfVxuXG4gIGNvbnN0IGJyZWFkY3J1bWJzID0gW3sgXCJAdHlwZVwiOiBcIkxpc3RJdGVtXCIsIHBvc2l0aW9uOiAxLCBuYW1lOiBcIkhvbWVcIiwgaXRlbTogYCR7U0lURX0vYCB9XTtcbiAgaWYgKGNsZWFuUGFnZSkge1xuICAgIGNsZWFuUGFnZS5zcGxpdChcIi9cIikuZm9yRWFjaCgocGFydCwgaW5kZXgsIHBhcnRzKSA9PiB7XG4gICAgICBicmVhZGNydW1icy5wdXNoKHtcbiAgICAgICAgXCJAdHlwZVwiOiBcIkxpc3RJdGVtXCIsXG4gICAgICAgIHBvc2l0aW9uOiBpbmRleCArIDIsXG4gICAgICAgIG5hbWU6IHBhcnQucmVwbGFjZSgvLS9nLCBcIiBcIikucmVwbGFjZSgvXFxiXFx3L2csIChjaGFyYWN0ZXIpID0+IGNoYXJhY3Rlci50b1VwcGVyQ2FzZSgpKSxcbiAgICAgICAgaXRlbTogYCR7U0lURX0vJHtwYXJ0cy5zbGljZSgwLCBpbmRleCArIDEpLmpvaW4oXCIvXCIpfWBcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG4gIGdyYXBoLnB1c2goeyBcIkB0eXBlXCI6IFwiQnJlYWRjcnVtYkxpc3RcIiwgXCJAaWRcIjogYCR7Y2Fub25pY2FsfSNicmVhZGNydW1iYCwgaXRlbUxpc3RFbGVtZW50OiBicmVhZGNydW1icyB9KTtcblxuICByZXR1cm4gW1xuICAgIFtcImxpbmtcIiwgeyByZWw6IFwiY2Fub25pY2FsXCIsIGhyZWY6IGNhbm9uaWNhbCB9XSxcbiAgICBbXCJsaW5rXCIsIHsgcmVsOiBcImFsdGVybmF0ZVwiLCB0eXBlOiBcInRleHQvbWFya2Rvd25cIiwgaHJlZjogYCR7U0lURX0vJHtwYWdlfWAgfV0sXG4gICAgW1wibWV0YVwiLCB7IG5hbWU6IFwicm9ib3RzXCIsIGNvbnRlbnQ6IFJPQk9UUyB9XSxcbiAgICBbXCJtZXRhXCIsIHsgcHJvcGVydHk6IFwib2c6dGl0bGVcIiwgY29udGVudDogdGl0bGUgfV0sXG4gICAgW1wibWV0YVwiLCB7IHByb3BlcnR5OiBcIm9nOmRlc2NyaXB0aW9uXCIsIGNvbnRlbnQ6IGRlc2NyaXB0aW9uIH1dLFxuICAgIFtcIm1ldGFcIiwgeyBwcm9wZXJ0eTogXCJvZzp1cmxcIiwgY29udGVudDogY2Fub25pY2FsIH1dLFxuICAgIFtcIm1ldGFcIiwgeyBwcm9wZXJ0eTogXCJvZzp0eXBlXCIsIGNvbnRlbnQ6IHBhZ2UgPT09IFwiaW5kZXgubWRcIiA/IFwid2Vic2l0ZVwiIDogXCJhcnRpY2xlXCIgfV0sXG4gICAgW1wibWV0YVwiLCB7IG5hbWU6IFwidHdpdHRlcjp0aXRsZVwiLCBjb250ZW50OiB0aXRsZSB9XSxcbiAgICBbXCJtZXRhXCIsIHsgbmFtZTogXCJ0d2l0dGVyOmRlc2NyaXB0aW9uXCIsIGNvbnRlbnQ6IGRlc2NyaXB0aW9uIH1dLFxuICAgIFtcInNjcmlwdFwiLCB7IHR5cGU6IFwiYXBwbGljYXRpb24vbGQranNvblwiIH0sIHNlcmlhbGl6ZUpTT05Gb3JIVE1MKHsgXCJAY29udGV4dFwiOiBcImh0dHBzOi8vc2NoZW1hLm9yZ1wiLCBcIkBncmFwaFwiOiBncmFwaCB9KV1cbiAgXTtcbn1cbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiL3NjcmF0Y2gvd29yay9hY2UtZG9jcy9kb2NzLy52aXRlcHJlc3NcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIi9zY3JhdGNoL3dvcmsvYWNlLWRvY3MvZG9jcy8udml0ZXByZXNzL2xsbXMtZnVsbC5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vc2NyYXRjaC93b3JrL2FjZS1kb2NzL2RvY3MvLnZpdGVwcmVzcy9sbG1zLWZ1bGwuanNcIjtpbXBvcnQgeyByZWFkRmlsZSB9IGZyb20gXCJub2RlOmZzL3Byb21pc2VzXCI7XG5pbXBvcnQgcGF0aCBmcm9tIFwibm9kZTpwYXRoXCI7XG5pbXBvcnQgeyBTSVRFIH0gZnJvbSBcIi4vc2l0ZS1jb25zdGFudHMuanNcIjtcblxuY29uc3QgRVhDTFVERUQgPSBuZXcgU2V0KFtcIjQwNC5tZFwiXSk7XG5jb25zdCBQUklWQVRFX1BSRUZJWEVTID0gW1wiYWRtaW4vXCJdO1xuXG4vKiogUGFnZXMgdGhhdCBhcmUgcGFydCBvZiB0aGUgc2l0ZSBidXQgbm90IHBhcnQgb2YgdGhlIHB1YmxpYyBkb2N1bWVudGF0aW9uLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGlzUHVibGljUGFnZShwYWdlKSB7XG4gIHJldHVybiAhRVhDTFVERUQuaGFzKHBhZ2UpICYmICFQUklWQVRFX1BSRUZJWEVTLnNvbWUoKHByZWZpeCkgPT4gcGFnZS5zdGFydHNXaXRoKHByZWZpeCkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc3RyaXBGcm9udG1hdHRlcihzb3VyY2UpIHtcbiAgcmV0dXJuIHNvdXJjZS5yZXBsYWNlKC9eLS0tXFxyP1xcbltcXHNcXFNdKj9cXHI/XFxuLS0tXFxyP1xcbj8vLCBcIlwiKS50cmltKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwYWdlVGl0bGUoc291cmNlLCBmYWxsYmFjaykge1xuICBjb25zdCBmbSA9IHNvdXJjZS5tYXRjaCgvXi0tLVxccj9cXG5bXFxzXFxTXSo/XnRpdGxlOlxccypcIj8oW15cIlxcclxcbl0rPylcIj9cXHMqJC9tKTtcbiAgaWYgKGZtKSByZXR1cm4gZm1bMV07XG4gIGNvbnN0IGgxID0gc291cmNlLm1hdGNoKC9eI1xccysoLispJC9tKTtcbiAgcmV0dXJuIGgxID8gaDFbMV0udHJpbSgpIDogZmFsbGJhY2s7XG59XG5cbi8qKlxuICogQnVpbGRzIC9sbG1zLWZ1bGwudHh0OiBldmVyeSBwdWJsaWMgcGFnZSBhcyBNYXJrZG93biwgaW4gc2l0ZSBvcmRlciwgZWFjaFxuICogcHJlY2VkZWQgYnkgaXRzIGNhbm9uaWNhbCBVUkwuIEFnZW50cyBjYW4gaW5nZXN0IHRoZSB3aG9sZSBkb2N1bWVudGF0aW9uIGluXG4gKiBvbmUgcmVxdWVzdCBpbnN0ZWFkIG9mIGNyYXdsaW5nIHBhZ2UgYnkgcGFnZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGJ1aWxkTGxtc0Z1bGwoc3JjRGlyLCBwYWdlcykge1xuICBjb25zdCBzZWN0aW9ucyA9IFtdO1xuICBmb3IgKGNvbnN0IHBhZ2Ugb2YgcGFnZXMuZmlsdGVyKGlzUHVibGljUGFnZSkpIHtcbiAgICBjb25zdCBzb3VyY2UgPSBhd2FpdCByZWFkRmlsZShwYXRoLmpvaW4oc3JjRGlyLCBwYWdlKSwgXCJ1dGY4XCIpO1xuICAgIGNvbnN0IGNsZWFuID0gcGFnZSA9PT0gXCJpbmRleC5tZFwiID8gXCJcIiA6IHBhZ2UucmVwbGFjZSgvXFwubWQkLywgXCJcIikucmVwbGFjZSgvXFwvaW5kZXgkLywgXCJcIik7XG4gICAgY29uc3QgdXJsID0gY2xlYW4gPyBgJHtTSVRFfS8ke2NsZWFufWAgOiBgJHtTSVRFfS9gO1xuICAgIGNvbnN0IHRpdGxlID0gcGFnZVRpdGxlKHNvdXJjZSwgY2xlYW4gfHwgXCJIb21lXCIpO1xuICAgIHNlY3Rpb25zLnB1c2goYCMjICR7dGl0bGV9XFxuXFxuU291cmNlOiAke3VybH1cXG5cXG4ke3N0cmlwRnJvbnRtYXR0ZXIoc291cmNlKX1gKTtcbiAgfVxuICByZXR1cm4gW1xuICAgIFwiIyBUaGUgQWNlIEJhc2UgRG9jdW1lbnRhdGlvbiAoZnVsbCB0ZXh0KVwiLFxuICAgIFwiXCIsXG4gICAgYD4gQ29tcGxldGUgTWFya2Rvd24gb2YgJHtTSVRFfS4gRm9yIGEgc2hvcnQgaW5kZXggc2VlICR7U0lURX0vbGxtcy50eHQuYCxcbiAgICBcIlwiLFxuICAgIHNlY3Rpb25zLmpvaW4oXCJcXG5cXG4tLS1cXG5cXG5cIiksXG4gICAgXCJcIlxuICBdLmpvaW4oXCJcXG5cIik7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQTBSLFNBQVMsVUFBVSxPQUFPLFlBQUFBLFdBQVUsTUFBTSxpQkFBaUI7QUFDclYsT0FBT0MsV0FBVTtBQUNqQixTQUFTLGlCQUFBQyxzQkFBcUI7QUFDOUIsU0FBUyxvQkFBb0I7QUFDN0IsT0FBTyxpQkFBaUI7OztBQ0pxUixJQUFNLGVBQWU7QUFFM1QsSUFBTSxpQkFBaUI7QUFDdkIsSUFBTSxhQUFhOzs7QUNIZ1IsSUFBTSxrQkFBa0I7QUFDbFUsSUFBTSxnQkFBZ0IsUUFBUSxJQUFJLGNBQWMsUUFBUSxJQUFJLGVBQWUsZUFDdkUsV0FBVyxRQUFRLElBQUksVUFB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LGVBQWUsMEJBQXFCLE1BQU0sV0FBVyxhQUFhO0FBQUEsVUFDbEYsRUFBRSxNQUFNLFVBQVUsZUFBZSw0QkFBdUIsTUFBTSxXQUFXLGVBQWU7QUFBQSxVQUN4RixFQUFFLE1BQU0sYUFBYSxlQUFlLCtCQUEwQixNQUFNLFdBQVcsa0JBQWtCO0FBQUEsVUFDakcsRUFBRSxNQUFNLFlBQVksZUFBZSw4QkFBeUIsTUFBTSxXQUFXLGlCQUFpQjtBQUFBLFFBQ2hHO0FBQUEsTUFDRjtBQUFBLE1BQ0E7QUFBQSxRQUNFLE1BQU07QUFBQSxRQUNOLE9BQU87QUFBQSxVQUNMLEVBQUUsTUFBTSxZQUFZLGVBQWUsY0FBYyxNQUFNLFdBQVcsT0FBTztBQUFBLFVBQ3pFLEVBQUUsTUFBTSxxQkFBcUIsZUFBZSx1Q0FBa0MsTUFBTSxXQUFXLGVBQWU7QUFBQSxRQUNoSDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQSxRQUFRLEVBQUUsVUFBVSxRQUFRO0FBQUEsSUFDNUIsU0FBUyxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsR0FBRyxPQUFPLGVBQWU7QUFBQSxJQUNoRCxhQUFhO0FBQUEsTUFDWCxFQUFFLE1BQU0sRUFBRSxLQUFLLGFBQWEsR0FBRyxNQUFNLFNBQVMsV0FBVyx3QkFBd0I7QUFBQSxNQUNqRixFQUFFLE1BQU0sRUFBRSxLQUFLLGVBQWUsR0FBRyxNQUFNLHFDQUFxQyxXQUFXLHFCQUFxQjtBQUFBLE1BQzVHLEVBQUUsTUFBTSxFQUFFLEtBQUssV0FBVyxHQUFHLE1BQU0sNEJBQTRCLFdBQVcsMkJBQTJCO0FBQUEsSUFDdkc7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFdBQVc7QUFBQSxJQUNiO0FBQUEsRUFDRjtBQUNGLENBQUM7IiwKICAibmFtZXMiOiBbInJlYWRGaWxlIiwgInBhdGgiLCAiZmlsZVVSTFRvUGF0aCIsICJwYXRoIiwgInBhdGgiLCAiX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCIsICJET0NTX0RJUiIsICJmaWxlVVJMVG9QYXRoIiwgInBhdGgiLCAicmVhZEZpbGUiXQp9Cg==
