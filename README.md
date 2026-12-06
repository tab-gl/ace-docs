# ACE-DOCS

The central technical documentation portal for The Ace Base.

## Stack

- [Astro](https://astro.build/)
- [Starlight](https://starlight.astro.build/)
- Markdown content
- Custom Milk & Orange design system
- Instrument Serif display typography and Satoshi interface typography

## Development

Requires Node.js 22 or newer and npm.

```sh
npm install
npm run dev
```

## Validation and production build

```sh
npm test
npm run build
npm run preview
```

The static site is generated in `dist/`.

## Content architecture

The existing `docs/` directory remains the canonical source of Markdown content. Starlight loads it through Astro's content collection loader, so existing project guides and URLs do not need to be duplicated or moved.

- `docs/index.md`: portal landing page
- `docs/about.md`: organization information
- `docs/projects.md`: project directory
- `docs/projects/typace.md` and `docs/projects/typace-api.md`: Typace
- `docs/projects/ace-id-sdk.md` and its platform guides: Ace ID SDK
- `src/content.config.js`: Starlight content collection
- `src/styles/milk-orange.css`: shared design system
- `astro.config.mjs`: site, navigation, metadata, and Starlight configuration

## Deployment

This is a static Astro site. Use:

- Build command: `npm run build`
- Output directory: `dist`

The project is intentionally hosting-neutral. See Astro's deployment guide for Cloudflare, Vercel, Netlify, GitHub Pages, and other static hosts:

https://docs.astro.build/en/guides/deploy/
