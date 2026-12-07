import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const DOCS_DIR = fileURLToPath(new URL("..", import.meta.url));
const REPO_DIR = path.resolve(DOCS_DIR, "..");

function plain(markdown) {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Extracts question/answer pairs from a page's FAQ section: an H2 whose text
 * mentions FAQs or common questions, with each H3 as a question and the text
 * up to the next heading as its answer.
 */
export function extractFaq(markdown, { maxAnswer = 600 } = {}) {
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

export function readPageSource(page) {
  try {
    return readFileSync(path.join(DOCS_DIR, page), "utf8");
  } catch {
    return "";
  }
}

/** ISO date of the last commit that touched the page, or null outside a git checkout. */
export function lastModified(page) {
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
