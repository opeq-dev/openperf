# @openperf/sdk

The [OpenPerf](https://openperf.app) SDK for Node.js, Bun and the browser, with the `openperf` CLI.
It collects traces, logs, errors, web vitals and session replays and sends them to your OpenPerf
instance.

## Install

```bash
npm i @openperf/sdk
```

The server entry point needs Node.js 24.11.1 or later, or Bun.

## Node.js and Bun

Put `init` in its own file so it runs before your app imports any libraries:

```js
// instrument.mjs
import { init } from "@openperf/sdk/node";

init({
  dsn: "https://opf_…@ingest.example.com",
  environment: process.env.NODE_ENV,
  release: process.env.APP_RELEASE,
});
```

Without a `dsn` and without the `OPENPERF_DSN` variable, `init` does nothing. Copy the DSN from
**Settings → Projects → Connection**.

Load the file before the app:

```bash
node --import ./instrument.mjs app.mjs
bun --preload ./instrument.ts app.ts
```

For CommonJS, load the SDK with `require("@openperf/sdk/node")` and start with
`node --require ./instrument.cjs app.cjs`.

Bun has no loader hooks for ES modules, so the SDK loads the supported packages listed in your
`package.json` (`dependencies` and `devDependencies`) at startup. Packages the app imports without
listing them are not instrumented. Without `node_modules`, for example in a bundle, nothing is
loaded.

### OpenTelemetry

The server SDK sets up OpenTelemetry itself. If another SDK, such as Sentry 8+, already did, the
SDK warns and stays off. Initialize OpenPerf before it, or export OTLP from that setup to OpenPerf.

### Shutdown

The SDK sends buffered telemetry when the process ends on its own, crashes, or gets `SIGTERM` or
`SIGINT`. `process.exit()` stops the process at once, so await `flush()` before calling it:

```ts
import { flush } from "@openperf/sdk/node";

await flush();
process.exit(0);
```

## Browser

The browser entry point ships as an ES module. Call `init` once, as early as possible in your
entry file:

```ts
import { init } from "@openperf/sdk/browser";

init({
  dsn: "https://opf_…@ingest.example.com",
  environment: "production",
  release: "1.4.0",
});
```

Only `dsn` is required. `release` is needed for source maps.

## CLI

Use `openperf` in CI to register releases and upload browser source maps. It reads
`OPENPERF_URL`, `OPENPERF_AUTH_TOKEN`, `OPENPERF_PROJECT` and `OPENPERF_RELEASE`, or the matching
flags:

```bash
npx openperf releases create --ref "$(git rev-parse HEAD)"
npx openperf sourcemaps upload dist
```

The upload takes every `.map` file in the directory, follows symlinks and skips `node_modules`.
A symlink that points to a missing file stops the whole upload with `ENOENT` and the file's
path, so a release never ends up with some of its maps missing. Maps over the size limit are
skipped: the CLI names each one and exits with code 1.

## Versions

The SDK is versioned apart from the OpenPerf server. Any `0.x` server accepts telemetry from any
`0.x` SDK. Changes are listed in [CHANGELOG.md](https://github.com/opeq-dev/openperf/blob/main/packages/sdk/CHANGELOG.md).

## Documentation

- [SDK overview](https://openperf.app/docs/sdk)
- [Node.js & Bun](https://openperf.app/docs/sdk/server)
- [Browser](https://openperf.app/docs/sdk/browser)
- [CLI](https://openperf.app/docs/sdk/cli)

## License

[Apache-2.0](./LICENSE). Third-party code bundled into `dist` is listed in
[THIRD_PARTY_LICENSES.md](./THIRD_PARTY_LICENSES.md).
