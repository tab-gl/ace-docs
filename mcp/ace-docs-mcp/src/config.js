import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadDocs } from "./docs.js";
import { buildIndex } from "./search.js";

const here = path.dirname(fileURLToPath(import.meta.url));

export const DEFAULT_DOCS_DIR = path.resolve(here, "../../../docs");

export async function loadCorpus(dir = process.env.ACE_DOCS_DIR ? path.resolve(process.env.ACE_DOCS_DIR) : DEFAULT_DOCS_DIR) {
  const pages = await loadDocs(dir);
  return { pages, byId: new Map(pages.map((p) => [p.id, p])), index: buildIndex(pages) };
}
