// Tells IndexNow (Bing, Yandex, Seznam, Naver) that the documentation changed.
//
// The key is the 32-character hex file in docs/public (served at https://docs.ace-base.cc/<key>.txt).
// The URL list is every page in the built sitemap, so a deploy asks the engines to recrawl
// the pages that changed. Run after the build: `node scripts/ping-indexnow.mjs [--dry-run]`.
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "docs/public");
const sitemapPath = path.join(root, "docs/.vitepress/dist/sitemap.xml");
const ENDPOINT = "https://api.indexnow.org/indexnow";

const dryRun = process.argv.includes("--dry-run");

async function readKey() {
  const names = await readdir(publicDir);
  const keyFile = names.find((name) => /^[0-9a-f]{32}\.txt$/.test(name));
  if (!keyFile) throw new Error("No IndexNow key file (32 hex characters + .txt) in docs/public.");
  return { key: keyFile.replace(/\.txt$/, ""), keyLocation: `https://docs.ace-base.cc/${keyFile}` };
}

async function readUrls() {
  const xml = await readFile(sitemapPath, "utf8");
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
}

const { key, keyLocation } = await readKey();
const urlList = await readUrls();
if (!urlList.length) throw new Error("The sitemap lists no URLs.");

const payload = { host: "docs.ace-base.cc", key, keyLocation, urlList };
if (dryRun) {
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}

const response = await fetch(ENDPOINT, {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload)
});
console.log(`IndexNow: ${response.status} ${response.statusText} for ${urlList.length} URLs`);
if (!response.ok) {
  console.error((await response.text()).slice(0, 300));
  process.exit(1);
}
