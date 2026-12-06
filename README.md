# ACE-DOCS

The central technical documentation portal for The Ace Base.

## Stack

- [Next.js](https://nextjs.org/) (static export)
- [Fumadocs](https://fumadocs.dev/) (`fumadocs-core`, `fumadocs-ui`, `fumadocs-mdx`)
- Markdown and MDX content in `docs/`, the canonical source
- Milk & Orange design tokens in `app/global.css`
- Instrument Serif (self-hosted via `@fontsource`) and Satoshi (Fontshare)

## Development

Requires Node.js 22 or newer and npm.

```sh
npm install
npm run dev
```

## Validation and production build

```sh
npm test          # content and link checks
npm run typecheck # Fumadocs source generation + TypeScript
npm run build     # static site in out/
npm start         # serve the static out/ directory locally
```

## Content architecture

- `docs/index.mdx`: landing page with project cards
- `docs/about.md`: organization information
- `docs/projects/index.md`: project directory (`/projects`)
- `docs/projects/**`: product guides, grouped by folder
- `source.config.ts`: Fumadocs collection (points at `docs/`)
- `lib/source.ts`: Fumadocs page source and routing
- `app/(docs)/`: docs layout and catch-all page route
- `app/layout.config.tsx`: navigation title and links
- `public/`: icon, `robots.txt`, `llms.txt`

## Deployment

Static export. Use:

- Build command: `npm run build`
- Output directory: `out`

The build is hosting-neutral; any static host works.
