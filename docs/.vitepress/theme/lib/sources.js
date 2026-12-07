/**
 * Presents a cited page the way a social profile is presented: the publisher,
 * a handle and a mark. Docs pages are published as @tab.gl; GitHub pages as the
 * owner handle (for example @tab-gl). Anything else shows its own host.
 */
const DOCS_HOSTS = new Set(["docs.ace-base.cc", "ace-base.cc", "localhost", "127.0.0.1"]);

export function sourceIdentity(url = "") {
  let host = "";
  let segments = [];
  try {
    const parsed = new URL(url, "https://docs.ace-base.cc");
    host = parsed.hostname.replace(/^www\./, "");
    segments = parsed.pathname.split("/").filter(Boolean);
  } catch {
    host = "";
  }

  if (host === "github.com") {
    const owner = segments[0] || "github";
    return { name: "GitHub", handle: `@${owner}`, mark: "G", tone: "github" };
  }
  if (!host || DOCS_HOSTS.has(host)) {
    return { name: "The Ace Base Docs", handle: "@tab.gl", mark: "A", tone: "docs" };
  }
  return { name: host, handle: `@${host}`, mark: host.charAt(0).toUpperCase(), tone: "web" };
}
