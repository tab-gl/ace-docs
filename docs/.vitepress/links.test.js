import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { access, readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const docsDir = path.resolve(root, "..");

// Repositories this site may link to. Everything here is public; the private
// ones (tab-gl/AIDC, tab-gl/site, aceyash-dev/ace-id) are deliberately absent —
// a link to them is a dead end for a reader who is not signed in.
const PUBLIC_REPOS = new Set([
  "tab-gl/aid-sdk",
  "tab-gl/aid-cli",
  "tab-gl/ace-docs",
  "tab-gl/homebrew-tap",
  "tab-gl/scoop-bucket",
  "tab-gl/Typace",
  "aceyash-dev/Typace",
  // third-party, not ours
  "openid/AppAuth-iOS"
]);

async function markdownFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === ".vitepress" || entry.name === "public") continue;
      files.push(...(await markdownFiles(full)));
    } else if (entry.name.endsWith(".md")) {
      files.push(full);
    }
  }
  return files;
}

test("documentation links only to public repositories", async () => {
  const files = await markdownFiles(docsDir);
  assert.ok(files.length > 10, "expected the documentation pages to be found");

  const offenders = [];
  for (const file of files) {
    const text = await readFile(file, "utf8");
    for (const match of text.matchAll(/https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)/g)) {
      const repo = `${match[1]}/${match[2]}`;
      if (!PUBLIC_REPOS.has(repo)) {
        offenders.push(`${path.relative(docsDir, file)} -> ${repo}`);
      }
    }
  }

  assert.deepEqual(offenders, [], `links to repositories that are not known-public:\n${offenders.join("\n")}`);
});

test("the private implementation stays unlinked and is described as private", async () => {
  const aceId = await readFile(path.join(docsDir, "projects", "ace-id.md"), "utf8");
  assert.match(aceId, /private/i, "the Ace ID guide says the implementation is private");
  assert.equal(/github\.com\/tab-gl\/AceID|github\.com\/aceyash-dev\/ace-id/.test(aceId), false);
});

test("every internal link resolves to a documentation page", async () => {
  const files = await markdownFiles(docsDir);
  const broken = [];

  const exists = (candidate) => access(candidate).then(() => true, () => false);

  for (const file of files) {
    const text = await readFile(file, "utf8");
    for (const match of text.matchAll(/\]\((\/[^)\s]*)/g)) {
      const target = match[1].split("#")[0].replace(/\/+$/, "");
      if (!target) continue;
      const relative = target.replace(/^\/+/, "");
      const candidates = [
        path.join(docsDir, `${relative}.md`),
        path.join(docsDir, relative, "index.md"),
        path.join(docsDir, "public", relative)
      ];
      if (!(await Promise.all(candidates.map(exists))).some(Boolean)) {
        broken.push(`${path.relative(docsDir, file)} -> ${match[1]}`);
      }
    }
  }

  assert.deepEqual(broken, [], `internal links with no page behind them:\n${broken.join("\n")}`);
});

test("every internal link with an anchor points at a heading on the target page", async () => {
  const files = await markdownFiles(docsDir);
  const slug = (heading) => heading
    .trim()
    .toLowerCase()
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-");

  const headings = new Map();
  for (const file of files) {
    const text = await readFile(file, "utf8");
    const slugs = new Set(
      [...text.matchAll(/^#{1,6}\s+(.+)$/gm)].map((match) => slug(match[1]))
    );
    headings.set(path.relative(docsDir, file), slugs);
  }

  const broken = [];
  for (const file of files) {
    const text = await readFile(file, "utf8");
    for (const match of text.matchAll(/\]\((\/[^)\s]*#[^)\s]+)/g)) {
      const [target, anchor] = match[1].split("#");
      const relative = target.replace(/^\/+|\/+$/g, "");
      const page = relative ? `${relative}.md` : "index.md";
      const slugs = headings.get(page);
      if (!slugs) continue; // the page-level link test reports missing pages
      if (!slugs.has(slug(anchor))) {
        broken.push(`${path.relative(docsDir, file)} -> ${match[1]}`);
      }
    }
  }

  assert.deepEqual(broken, [], `anchors with no heading behind them:\n${broken.join("\n")}`);
});
