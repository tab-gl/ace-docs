# AI discovery layer

This repository publishes the documentation at <https://docs.ace-base.cc> together with the
machine-readable files AI agents and crawlers use to find it. Everything below is generated or
checked by the build, so it cannot drift from the pages.

## What the site exposes

| Endpoint | Source | Notes |
| --- | --- | --- |
| `/llms.txt` | `docs/public/llms.txt` (hand-written) | Discovery index. Curated descriptions live here. |
| `/llms-full.txt` | generated at build | Every page in one Markdown file, in reading order. |
| `/<route>.md` | generated at build | Source Markdown for one page, with a canonical header. |
| `/sitemap.xml` | VitePress | Canonical URL inventory. |
| `/robots.txt` | `docs/public/robots.txt` | Crawler policy: public documentation is open to search and AI crawlers. |

Each HTML page also advertises its Markdown twin:

```html
<link rel="alternate" type="text/markdown" href="https://docs.ace-base.cc/about.md">
```

## Adding or renaming a page

1. Add `docs/<path>.md` with `title` and `description` front matter.
2. Add a bullet for it in `docs/public/llms.txt`, in the right section, in the form
   `- [Title](https://docs.ace-base.cc/<path>): One sentence on what it covers.`
3. Run `npm test`. It fails if a page is unlisted, a link is dead or malformed, or front matter
   is missing.

The build derives `/llms-full.txt` and the Markdown endpoints from the source tree, so no other
step is needed. Page order follows `docs/.vitepress/site-constants.js` (home, about, projects, then
the sidebar order), with any unlisted page appended alphabetically.

## Commands

```bash
npm test          # SEO, theme and discovery-layer checks
npm run build     # tests, VitePress build, then generation + verification of the artifacts
npm run verify:live   # post-deploy smoke test against the live origin
```

`npm run build` fails if `llms.txt`, `robots.txt` or `sitemap.xml` are missing from the output, if
the sitemap does not cover every page, if a generated Markdown page lacks its canonical header or
still contains a root-relative link, or if `llms-full.txt` does not contain every page exactly once.

`npm run verify:live` checks the deployed origin: content types, status codes, sitemap coverage,
the Markdown alternate on each page, and that every internal link in `llms.txt` resolves. It runs
after each successful build workflow, nightly, and on demand via the **Verify AI discovery
endpoints** workflow.

## Search Console

`https://docs.ace-base.cc/sitemap.xml` is submitted under the `sc-domain:ace-base.cc` property.
Re-submission is not needed for content updates — Google re-reads the sitemap — but submit again
if the sitemap URL itself changes.

## Limits worth remembering

- `llms.txt` is a convention, not an indexing guarantee, and it grants no access to anything.
- `robots.txt` is not access control. Private documentation needs authentication.
- Markdown endpoints are deliberately not listed in the sitemap and carry a canonical header, so
  they stay a retrieval surface rather than a duplicate-content surface.
