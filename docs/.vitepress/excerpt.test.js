import { test } from "node:test";
import assert from "node:assert/strict";
import { excerpt } from "../../api/_lib/excerpt.js";

const TABLE = `| Option | Use it when | Where |
| --- | --- | --- |
| llms.txt | You want a short index | docs.ace-base.cc/llms.txt |
| llms-full.txt | You want everything | docs.ace-base.cc/llms-full.txt |`;

test("keeps table line breaks so Markdown still renders as a table", () => {
  const out = excerpt(`Intro line.\n\n${TABLE}`, 900);
  assert.equal(out, `Intro line.\n\n${TABLE}`);
});

test("never cuts a table row in half when the limit is reached", () => {
  const out = excerpt(`Intro.\n\n${TABLE}`, 120);
  for (const line of out.split("\n")) {
    if (line.startsWith("|")) assert.match(line, /\|$/);
  }
});

test("closes an open code fence left by a cut", () => {
  const code = "```sh\n" + Array.from({ length: 40 }, (_, i) => `echo line ${i}`).join("\n") + "\n```";
  const out = excerpt(code, 120);
  assert.equal((out.match(/^```/gm) || []).length % 2, 0);
});

test("returns empty string for empty input", () => {
  assert.equal(excerpt("", 100), "");
  assert.equal(excerpt(null, 100), "");
});
