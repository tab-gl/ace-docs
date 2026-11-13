import { defineConfig } from "vitepress";
import { BLUESKY_ICON } from "./social-icons.js";
import {
  AERO_DOCK_URL, BLUESKY, DOCS_PATHS, LANGUAGE, ROBOTS, SITE, SITE_ICON, PROJECTS,
  TYPOGRAPHY_FONT_URL, DISPLAY_FONT_URL
} from "./site-constants.js";
import { transformHead } from "./seo.js";

export default defineConfig({
  title: "ACE-DOCS",
  description: "Technical documentation for The Ace Base and its projects, including Typace, Ace ID SDK, and Ace ID CLI.",
  lang: LANGUAGE,
  cleanUrls: true,
  lastUpdated: false,
  sitemap: { hostname: SITE },
  head: [
    ["link", { rel: "preconnect", href: "https://api.fontshare.com" }],
    ["link", { rel: "preconnect", href: "https://fonts.googleapis.com" }],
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
      { text: "About", link: DOCS_PATHS.about },
      { text: "Projects", link: DOCS_PATHS.projects },
      { text: "Intridium Dock", link: AERO_DOCK_URL, target: "_blank", rel: "noreferrer" }
    ],
    sidebar: [
      {
        text: "Introduction",
        items: [
          { text: "About The Ace Base", link: DOCS_PATHS.about },
          { text: "Projects Overview", link: DOCS_PATHS.projects }
        ]
      },
      {
        text: "Projects",
        items: [
          ...PROJECTS.map((project) => ({
            text: project.name,
            collapsed: true,
            items: project.items
          })),
          {
            text: "Ace ID CLI",
            collapsed: true,
            items: [
              { text: "Overview", link: "/projects/aid-cli" }
            ]
          }
        ]
      }
    ],
    search: { provider: "local" },
    outline: { level: [2, 3], label: "On this page" },
    socialLinks: [{ icon: { svg: BLUESKY_ICON }, link: BLUESKY, ariaLabel: "Bluesky: @ace-base.cc" }],
    footer: {
      message: "Technical documentation by The Ace Base.",
      copyright: "Copyright © 2025-present The Ace Base"
    }
  }
});
