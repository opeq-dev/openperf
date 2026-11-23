# Web Corpsite

## Navigation & Layout

- Top-level root tabs are ordered in `content/docs/meta.json`: `Docs`, `SDK`, `Deft UI`, `API`, `Reference`, `Development`.
- Use flat, non-collapsible sidebar sections (`---Section---` + `...folder`) in narrative docs (`Docs`, `SDK`, `Deft UI`). Use collapsible tag folders grouped under non-collapsible headings in `API` (`src/libs/source/source.ts`).
- Do not add card-only section index pages inside `Docs`; link directly to content pages.
- Do not add decorative page-level particle animations.

## Generated Docs

- **HTTP API (`content/docs/api/`):** generated from `apps/web/openapi.json` via `fumadocs-openapi`. Keep tags, summaries, descriptions and security in `apps/api` controllers and `create-openapi-document.ts` — never duplicate them in `apps/web-corpsite`. Regenerate with `bun run --cwd apps/api openapi`.
- **TypeScript APIs (`<auto-type-table>`):** prefer `fumadocs-typescript`'s `<auto-type-table path="..." name="..." />` reading real interfaces and JSDoc from workspace packages over hand-maintained option tables. Use `<TypeTable>` for manual flag/option tables (e.g. CLI).
- **Deft messages (`src/locales`):** Deft previews read the compiled Lingui catalog. After a Deft message changes, run `bun run --cwd apps/web-corpsite i18n`.

## Writing Style

- Lead with facts; omit filler, obvious UI narration ("click the button in the top right", column-by-column tables of self-explanatory lists) and unnecessary `Callout` boxes.
- In SDK examples, pass configuration explicitly to `init({ dsn: process.env.OPENPERF_DSN })` / `init({ dsn: import.meta.env.VITE_OPENPERF_DSN })` instead of relying on implicit external env variables.
- Use `<Screenshot>` sparingly — only on dashboard exploration screens where the UI itself is the subject. Remove unused `.webp` files from `public/screenshots/`.
- Internal links are `/docs/...` paths. `contentLinks.test.ts` fails on a page or `#anchor` that does not exist.

## Deft Component Docs

- Frontmatter: `title`, concise `description`, and `links` (`Base UI` / upstream library + `Source`) rendered by `PageHeader` — do not repeat links in the body.
- Section order: hero `<Example />` + minimal `tsx` snippet -> `## When to use` (only when overlapping alternatives exist) -> `## Anatomy` (compound components only) -> variants/states/composition with compact spec tables -> `## API` (`<TypeTable />`).
- Omit `## Accessibility` sections (put actionable requirements inline), internal CSS/Tailwind/DOM details, and boilerplate props (`ref`, `className`).
- Every file in `examples/*/*.tsx` must be referenced by `<Example path="..." />` once (`src/libs/examples/examples.test.ts`). Keep `wide` / `height` on viewport-dependent examples.
