# Web Corpsite

## Navigation & Layout

- Top-level root tabs are ordered in `content/docs/meta.json`: `Docs`, `API`, `Deft UI`, `Development`.
- `SDK` (`content/docs/sdk`) and `Self-hosting` (`content/docs/self-hosting`) are collapsible folders inside `Docs`, referenced by relative path (`"../../sdk"`). Their `index` is the folder link itself; don't list it in `pages`.
- When a page is removed, merged or renamed, add its old URL to `public/_redirects`.
- Use flat, non-collapsible sidebar sections (`---Section---` + `...folder`) in narrative docs (`Docs`, `Deft UI`). Use collapsible tag folders grouped under non-collapsible headings in `API` (`src/libs/source/source.ts`).
- Do not add card-only section index pages inside `Docs`; link directly to content pages.
- A sidebar link to the index of another tab ends with `#nd-page` (`[code][API](/docs/api#nd-page)`). Without the hash that index renders with the linking tab's sidebar.

## Generated Docs

- **HTTP API (`content/docs/api/`):** generated from `apps/web/openapi.json` via `fumadocs-openapi`. Keep tags, summaries, descriptions and security in `apps/api` controllers and `create-openapi-document.ts` — never duplicate them in `apps/web-corpsite`. Regenerate with `bun run --cwd apps/api openapi`.
- **TypeScript APIs (`<auto-type-table>`):** prefer `fumadocs-typescript`'s `<auto-type-table path="..." name="..." />` reading real interfaces and JSDoc from workspace packages over hand-maintained option tables. Use `<TypeTable>` for manual flag/option tables (e.g. CLI).
- **Deft messages (`src/locales`):** Deft previews read the compiled Lingui catalog. After a Deft message changes, run `bun run --cwd apps/web-corpsite i18n`.

## Writing Style

- Describe what the UI cannot tell: formulas, thresholds, search syntax, permissions. Leave out what the reader sees on screen: keyboard shortcuts, menu items, "click" and "hover" steps, columns, panels and what is where on a page.
- Lead with facts; omit filler, obvious UI narration ("click the button in the top right", column-by-column tables of self-explanatory lists) and unnecessary `Callout` boxes.
- In SDK examples, pass the DSN to `init` as a string, `init({ dsn: "https://opf_…@ingest.example.com" })`, the way the dashboard shows it. Don't read it from environment variables.
- Use `<Screenshot>` sparingly — only on dashboard exploration screens where the UI itself is the subject. Remove unused `.webp` files from `public/screenshots/`.
- Internal links are `/docs/...` paths pointing to existing pages and `#anchor` headings.
- One subject, one page: fold near-identical pages (one per provider, one per service) into a single page with `<Tabs>` or sections.

## Layout of Facts

- Use a Markdown table only to compare: at least 3 rows of at least 3 comparable attributes, each cell under ~15 words. A longer cell is a paragraph and belongs outside the table.
- Two-column "name → description" content takes a component instead:
  - metric definitions → `<Metrics>` / `<Metric title formula>`;
  - statuses and thresholds the UI shows as badges → `<States>` / `<State tone label>`;
  - environment variables → `<EnvVars>` / `<EnvVar name required default services>`, rarely tuned ones inside `<EnvVarsMore>`;
  - what something collects or supports → `<Features>` / `<Feature title summary>`, with edge cases as its collapsed children;
  - other short reference lists → bullet lists, grouped by when or what.
- Document a limit only when hitting it rejects or drops something the reader sent, as a sentence or a short list. Leave out internal limits (field lengths, code lifetimes, page sizes).
- Show UI instead of describing it field by field: `<Screenshot>` for dashboard screens, `<MessagePreview>` for alert messages.

## Deft Component Docs

- Frontmatter: `title`, concise `description`, and `links` (`Base UI` / upstream library + `Source`) rendered by `PageHeader` — do not repeat links in the body.
- Section order: hero `<Example />` + minimal `tsx` snippet -> `## When to use` (only when overlapping alternatives exist) -> `## Anatomy` (compound components only) -> variants/states/composition with compact spec tables -> `## API` (`<TypeTable />`).
- Omit `## Accessibility` sections (put actionable requirements inline), internal CSS/Tailwind/DOM details, and boilerplate props (`ref`, `className`).
- Every file in `examples/*/*.tsx` must be referenced by `<Example path="..." />` once. Keep `wide` / `height` on viewport-dependent examples.
