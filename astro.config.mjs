import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

const organizationSchema = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://docs.ace-base.cc/#organization",
  name: "The Ace Base",
  url: "https://ace-base.cc/",
  logo: "https://docs.ace-base.cc/icon.png",
  sameAs: ["https://bsky.app/profile/ace-base.cc"]
});

export default defineConfig({
  site: "https://docs.ace-base.cc",
  trailingSlash: "never",
  publicDir: "./docs/public",
  outDir: "./dist",
  integrations: [
    starlight({
      title: "ACE-DOCS",
      description:
        "Technical documentation for The Ace Base, including Typace, Ace ID SDK, integrations, and developer references.",
      logo: {
        src: "./src/assets/icon.png",
        alt: "The Ace Base"
      },
      social: [
        {
          icon: "blueSky",
          label: "Bluesky",
          href: "https://bsky.app/profile/ace-base.cc"
        }
      ],
      customCss: ["./src/styles/milk-orange.css"],
      components: {
        Sidebar: "./src/components/Sidebar.astro",
        Hero: "./src/components/Hero.astro"
      },
      head: [
        {
          tag: "link",
          attrs: {
            rel: "preconnect",
            href: "https://api.fontshare.com"
          }
        },
        {
          tag: "link",
          attrs: {
            rel: "preconnect",
            href: "https://fonts.googleapis.com"
          }
        },
        {
          tag: "link",
          attrs: {
            rel: "preconnect",
            href: "https://fonts.gstatic.com",
            crossorigin: ""
          }
        },
        {
          tag: "link",
          attrs: {
            rel: "stylesheet",
            href: "https://api.fontshare.com/v2/css?f[]=satoshi@300,400,500,700,900&display=swap"
          }
        },
        {
          tag: "link",
          attrs: {
            rel: "stylesheet",
            href: "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap"
          }
        },
        {
          tag: "script",
          attrs: { type: "application/ld+json" },
          content: organizationSchema
        }
      ],
      editLink: {
        baseUrl: "https://github.com/tab-gl/ace-docs/edit/main/docs/"
      },
      sidebar: [
        {
          label: "Introduction",
          items: [
            { label: "Home", link: "/" },
            { label: "About The Ace Base", link: "/about" },
            { label: "Projects", link: "/projects" }
          ]
        },
        {
          label: "Typace",
          items: [
            { label: "Overview", link: "/projects/typace" },
            { label: "API reference", link: "/projects/typace-api" }
          ]
        },
        {
          label: "Ace ID SDK",
          items: [
            { label: "Overview", link: "/projects/ace-id-sdk" },
            { label: "JavaScript / TypeScript", link: "/projects/ace-id-sdk/javascript" },
            { label: "React", link: "/projects/ace-id-sdk/react" },
            { label: "Server / SSR", link: "/projects/ace-id-sdk/server" },
            { label: "Android", link: "/projects/ace-id-sdk/android" },
            { label: "Errors & troubleshooting", link: "/projects/ace-id-sdk/errors" },
            { label: "Migration", link: "/projects/ace-id-sdk/migration" }
          ]
        }
      ],
      markdown: {
        headingLinks: true,
        processedDirs: ["./docs/"]
      },
      tableOfContents: {
        minHeadingLevel: 2,
        maxHeadingLevel: 3
      }
    })
  ]
});
