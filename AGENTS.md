# Agents

## Commits and PR Titles

Use conventional commit-style messages and PR titles: `type(scope): summary`.

Valid types are `feat`, `fix`, `docs`, `chore`, `refactor`, and `test`. Scopes are optional; use the affected package or area when helpful.

## Comments

- No comments. Do not add them. The exceptions are `TODO:` / `FIXME:` notes and JSDoc on the public API of published packages.

## Style Guide

### Code

- Inline values used once to minimize variables.
- Inline single-use helpers unless extraction hides a complex boundary or gives the logic a clear independent name.
- Prefer `map`, `filter`, and `flatMap` over loops. Use filter type guards to preserve downstream inference.
- Don't alias values that are already in scope (`const logs = trace.logs`); read `trace.logs` at each use. Introduce a variable only when it computes something, or when the expression is long and repeated.
- Name variables and functions in `camelCase`; name classes and interfaces in `PascalCase`.
- Start function names with a verb: `getFavoriteCaption`, `buildRows`, `parseCookie`. Exceptions: `to*`/`from*` conversions and zod schema factories; apps list their own.
- Move an object parameter's type into an interface named `<FunctionName>Params`: `getFavoriteCaption(params: GetFavoriteCaptionParams)`.

### Files and Imports

- Export one function or value per file. Related constants may share `constants.ts`.
- Group standalone types in the directory's `types.ts`; a file that exports only types is always `types.ts`. Keep a type next to its value when it's derived from it (`z.infer`, `typeof`) or is a function's `Params`/`Props`.
- Put collections of related helpers in the module's `libs/<name>/` directory.
- Re-export named symbols through barrels, marking type exports with `type`.
- Import through barrels. Use deep imports only to break an import cycle.
- Within a feature or directory, use relative imports to avoid self-cycles.

## Localization

- Every user-visible string goes through Lingui, in English source text: `t` from `useLingui()`, `<Trans>`, `<Plural>`, or a `msg` descriptor. `lingui/no-unlocalized-strings` enforces it.
- The `I18n` instance is per request. Never import the global `i18n` from `@lingui/core` or the global `t`, `select`, `selectOrdinal` from `@lingui/core/macro`.
- Components read the instance with `useLingui()`. Pure functions take an `i18n: I18n` parameter and resolve descriptors with ``i18n._(msg`…`)``. Module-level labels are `msg` descriptors, resolved at render.
- Format numbers, durations, percents and dates with the active locale (`formatNumber(value, i18n)`, `Intl` with `i18n.locale`), never with fixed English patterns.
- The API returns stable error codes; the web maps them to messages in `apps/web/src/libs/api`. Never show a server `message` to the user.
- Brand names, acronyms and code snippets stay literal. Run `bun run --cwd apps/web i18n:extract` after adding messages.

## Tests

- Name unit tests `should + <behavior> + <condition>` in plain English, describing behavior rather than implementation.
- Write tests with Vitest, importing from `vite-plus/test`. They run under the Bun runtime, so Bun APIs stay available.
- Don't test zod schemas: DTOs, response schemas, search-param schemas, and schema factories.

## OpenPerf

Package manager: `bun`. These rules take precedence over the general ones above.

### Responses

- Answer briefly: lead with the result, skip preamble and recaps. Expand only when asked.

### Project Rules

Read the page before working in its area:

- [Project layout](<apps/web-corpsite/content/docs/development/(conventions)/project-layout.mdx>): where code goes.
- [Code style](<apps/web-corpsite/content/docs/development/(conventions)/code-style.mdx>): OpenPerf code and test rules.
- [Frontend](<apps/web-corpsite/content/docs/development/(conventions)/frontend.mdx>): file names and classes in `apps/web`, `apps/web-corpsite` and `packages/deft`.
- [Logging](<apps/web-corpsite/content/docs/development/(conventions)/logging.mdx>): how services log.
- [Worktrees](<apps/web-corpsite/content/docs/development/(start)/worktree.mdx>): running several checkouts side by side.
- Inside an app, the page for its kind: [Nest apps](<apps/web-corpsite/content/docs/development/(apps)/nest-apps.mdx>) for `api`, [Web apps](<apps/web-corpsite/content/docs/development/(apps)/web-apps.mdx>) for `web` and `web-corpsite`, [Bun apps](<apps/web-corpsite/content/docs/development/(apps)/bun-apps.mdx>) for `api-ingest`, `worker-errors` and `worker-jobs`.

### Always

- In a linked worktree without `apps/api/.env.local`, run `bun run wt:setup` first. Never run `docker compose` in a worktree.
- Before handing work back, run `bun run check` and `bun run test`; `bun run check:fix` formats and applies fixes. Also run `bun run test:integration` when the change touches code it covers.
