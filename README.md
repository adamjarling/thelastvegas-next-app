# thelastvegas.com

Static archive site for The Last Vegas. Astro, built by Vercel.

- `pnpm dev`: local server
- `pnpm build`: type-check, then build to `dist/`

Content lives in `src/data/<collection>/*.yaml` (releases, shows, people, chapters, media),
generated from Adam's band archive. The schemas in `src/content.config.ts` require a
`source` on every record; records with `visibility: private` are never rendered.

Design: Theme 1 of the Claude Design canvas "The Last Vegas — Archive Site".
Rules: `output/thelastvegas-design-rules.md` in the band archive.
