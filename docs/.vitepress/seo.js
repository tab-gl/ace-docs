import { BLUESKY, LANGUAGE, ORG, PROJECTS, ROBOTS, SITE, SITE_ICON, SITE_ICON_SIZE } from "./site-constants.js";
import { extractFaq, firstPublished, lastModified, pageLabel, readPageSource } from "./seo-data.js";

const ORG_ID = `${ORG}/#organization`;
const WEBSITE_ID = `${SITE}/#website`;
const OG_LOCALE = LANGUAGE.replace("-", "_");
const AUTHOR = {
  "@type": "Person",
  name: "Yash Gupta",
  alternateName: "Ace Yash",
  url: "https://github.com/aceyash-dev"
};

function serializeJSONForHTML(value) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

/** The organization behind every page: one node shared by the whole graph. */
function organizationNode() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: "The Ace Base",
    alternateName: ["Ace Base", "TAB"],
    url: ORG + "/",
    description: "The Ace Base is an independent technology organization launched 31 July 2025 and based in India. It builds Ace ID, AIDC, the Ace ID SDK and CLI, and Typace. It is self-funded and not yet a registered entity.",
    foundingDate: "2025-07-31",
    logo: SITE_ICON,
    address: { "@type": "PostalAddress", addressCountry: "IN" },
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
    founder: AUTHOR
  };
}

function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: "The Ace Base Documentation",
    url: `${SITE}/`,
    publisher: { "@id": ORG_ID },
    inLanguage: LANGUAGE
  };
}

/** The project a page documents, matched by its overview path or page list. */
function projectFor(cleanPage, page) {
  return PROJECTS.find((candidate) =>
    candidate.pages?.includes(page) ||
    candidate.overviewPath?.replace(/^\/+|\/+$/g, "") === cleanPage
  );
}

function webpageNode({ canonical, title, description, project, published, modified }) {
  return {
    "@type": "WebPage",
    "@id": `${canonical}#webpage`,
    url: canonical,
    name: title,
    description,
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORG_ID },
    ...(project ? { mainEntity: { "@id": `${canonical}#software` } } : {}),
    inLanguage: LANGUAGE,
    ...(published ? { datePublished: published } : {}),
    ...(modified ? { dateModified: modified } : {})
  };
}

function softwareNode(project, canonical) {
  const isAidc = project.name === "AIDC";
  return {
    "@type": "SoftwareApplication",
    "@id": `${canonical}#software`,
    name: project.name,
    applicationCategory: "DeveloperApplication",
    url: project.url,
    documentation: canonical,
    provider: { "@id": ORG_ID },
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
  };
}

function articleNode({ canonical, title, description, published, modified }) {
  return {
    "@type": "TechArticle",
    "@id": `${canonical}#article`,
    headline: title,
    description,
    url: canonical,
    author: AUTHOR,
    publisher: { "@id": ORG_ID },
    mainEntityOfPage: { "@id": `${canonical}#webpage` },
    inLanguage: LANGUAGE,
    ...(published ? { datePublished: published } : {}),
    ...(modified ? { dateModified: modified } : {})
  };
}

function faqNode(canonical, page) {
  const faq = extractFaq(readPageSource(page));
  if (!faq.length) return null;
  return {
    "@type": "FAQPage",
    "@id": `${canonical}#faq`,
    url: canonical,
    inLanguage: LANGUAGE,
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer }
    }))
  };
}

/**
 * Home -> Projects -> Ace ID SDK for Dart. Each crumb is the page's own title
 * (its frontmatter title without the site suffix), not the URL segment, so a
 * breadcrumb result reads "Ace ID SDK for Dart" rather than "Ace Id Sdk Dart".
 */
function breadcrumbNode(cleanPage, canonical) {
  const items = [{ "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` }];
  if (cleanPage) {
    const parts = cleanPage.split("/");
    parts.forEach((_, index) => {
      const path = parts.slice(0, index + 1).join("/");
      items.push({
        "@type": "ListItem",
        position: index + 2,
        name: pageLabel(`${path}.md`),
        item: `${SITE}/${path}`
      });
    });
  }
  return { "@type": "BreadcrumbList", "@id": `${canonical}#breadcrumb`, itemListElement: items };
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
  const project = projectFor(cleanPage, page);
  const modified = lastModified(page);
  const published = page === "index.md" ? null : firstPublished(page);

  const graph = [
    organizationNode(),
    websiteNode(),
    webpageNode({ canonical, title, description, project, published, modified })
  ];
  if (project) graph.push(softwareNode(project, canonical));
  if (page !== "index.md") graph.push(articleNode({ canonical, title, description, published, modified }));
  const faq = faqNode(canonical, page);
  if (faq) graph.push(faq);
  graph.push(breadcrumbNode(cleanPage, canonical));

  const head = [
    ["link", { rel: "canonical", href: canonical }],
    ["link", { rel: "alternate", type: "text/markdown", href: `${SITE}/${page}` }],
    ["meta", { name: "robots", content: ROBOTS }],
    ["meta", { property: "og:locale", content: OG_LOCALE }],
    ["meta", { property: "og:title", content: title }],
    ["meta", { property: "og:description", content: description }],
    ["meta", { property: "og:url", content: canonical }],
    ["meta", { property: "og:type", content: page === "index.md" ? "website" : "article" }],
    ["meta", { property: "og:image:alt", content: "The Ace Base Documentation" }],
    ["meta", { property: "og:image:width", content: String(SITE_ICON_SIZE.width) }],
    ["meta", { property: "og:image:height", content: String(SITE_ICON_SIZE.height) }],
    ["meta", { name: "twitter:title", content: title }],
    ["meta", { name: "twitter:description", content: description }],
    ["meta", { name: "twitter:image:alt", content: "The Ace Base Documentation" }]
  ];
  // Open Graph article timestamps: the same dates the JSON-LD carries, for the
  // crawlers and social cards that read the meta tags instead of the graph.
  if (page !== "index.md") {
    if (published) head.push(["meta", { property: "article:published_time", content: published }]);
    if (modified) head.push(["meta", { property: "article:modified_time", content: modified }]);
  }
  head.push(["script", { type: "application/ld+json" }, serializeJSONForHTML({ "@context": "https://schema.org", "@graph": graph })]);
  return head;
}
