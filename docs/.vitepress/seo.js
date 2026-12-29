import { BLUESKY, LANGUAGE, ORG, PROJECTS, ROBOTS, SITE, SITE_ICON } from "./site-constants.js";
import { extractFaq, firstPublished, lastModified, readPageSource } from "./seo-data.js";

function serializeJSONForHTML(value) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

/** Build canonical, social, and structured-data metadata for a VitePress page. */
export function transformHead({ page, title, description }) {
  if (page === "404.md") return [["meta", { name: "robots", content: "noindex,follow" }]];
  // The /admin panel is a private tool, not a documentation page: keep it out
  // of search results and give it no canonical URL or structured data.
  if (page.startsWith("admin/")) return [["meta", { name: "robots", content: "noindex,nofollow" }]];

  const cleanPage = page === "index.md"
    ? ""
    : page.replace(/\.md$/, "").replace(/\/index$/, "");
  const canonical = cleanPage ? `${SITE}/${cleanPage}` : `${SITE}/`;

  // Project metadata uses overviewPath/items, not a pages array.
  // Keep the optional pages check for compatibility with older metadata entries.
  const project = PROJECTS.find((candidate) =>
    candidate.pages?.includes(page) ||
    candidate.overviewPath?.replace(/^\/+|\/+$/g, "") === cleanPage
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
      ...(project ? { mainEntity: { "@id": `${canonical}#software` } } : {}),
      inLanguage: LANGUAGE,
      ...(modified ? { dateModified: modified } : {})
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
      ...(isAidc ? {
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
      } : {})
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
      ...(published ? { datePublished: published } : {}),
      ...(modified ? { dateModified: modified } : {})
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
