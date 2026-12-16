/**
 * Shortens a documentation section for quoting without destroying its
 * Markdown. Blocks (paragraphs, lists, tables, code) keep their line breaks,
 * and the cut happens between blocks or lines, never inside a table row. If a
 * cut leaves a code fence open, the fence is closed.
 */
export function excerpt(text, maxChars = 900) {
  const blocks = String(text || "")
    .split(/\n\s*\n/)
    .map((block) => block.split("\n").map((line) => line.trimEnd()).join("\n").trim())
    .filter(Boolean);

  let out = "";
  for (const block of blocks) {
    const next = out ? `${out}\n\n${block}` : block;
    if (next.length <= maxChars) {
      out = next;
      continue;
    }
    if (!out) return cutLines(block, maxChars);
    break;
  }
  return out;
}

function cutLines(block, maxChars) {
  const kept = [];
  let size = 0;
  for (const line of block.split("\n")) {
    if (size + line.length + 1 > maxChars) break;
    kept.push(line);
    size += line.length + 1;
  }
  if (!kept.length) return "";
  const fences = kept.filter((line) => /^\s*(```|~~~)/.test(line)).length;
  if (fences % 2 === 1) kept.push("```");
  return `${kept.join("\n")}\n\n…`;
}
