import MiniSearch from "minisearch";

export function buildIndex(pages) {
  const index = new MiniSearch({
    idField: "id",
    fields: ["title", "description", "body"],
    storeFields: ["title", "description", "path", "url"],
    searchOptions: {
      boost: { title: 3, description: 2 },
      prefix: true,
      fuzzy: 0.2
    }
  });
  index.addAll(pages);
  return index;
}

export function snippetFor(body, query, length = 220) {
  const terms = String(query).toLowerCase().split(/\s+/).filter((t) => t.length > 1);
  const lower = body.toLowerCase();
  let at = -1;
  for (const term of terms) {
    at = lower.indexOf(term);
    if (at !== -1) break;
  }
  if (at === -1) at = 0;
  const start = Math.max(0, at - 60);
  const text = body.slice(start, start + length).replace(/\s+/g, " ").trim();
  return (start > 0 ? "…" : "") + text + (start + length < body.length ? "…" : "");
}
