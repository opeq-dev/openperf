# @openperf/sdk

The OpenPerf SDK with the `/node` and `/browser` entry points and the `openperf` CLI. `/node`
serves both Node.js and Bun.

## Node.js

Call `init()` in a file that Node loads before the app, so ES modules get instrumented too:
`node --import ./instrument.mjs app.mjs`.

## Bun

Call `init()` from `/node` in a file that Bun preloads: `bun --preload ./instrument.ts app.ts`. Bun has no
loader hooks for ES modules, so the SDK loads the supported packages listed in your
`package.json` (`dependencies` and `devDependencies`) at startup. Packages the app imports without
listing them are not instrumented. Without `node_modules`, for example in a bundle, nothing is
loaded.

## OpenTelemetry

The server SDK sets up OpenTelemetry itself. If another SDK, such as Sentry 8+, already did, the
SDK warns and stays off. Initialize OpenPerf before it, or export OTLP from that setup to OpenPerf.

## Shutdown

The SDK sends buffered telemetry when the process ends on its own, crashes, or gets `SIGTERM` or
`SIGINT`. `process.exit()` stops the process at once, so await `flush()` before calling it:

```ts
import { flush } from "@openperf/sdk/node";

await flush();
process.exit(0);
```

## Source maps

The CLI uploads every `.map` file in the directory, follows symlinks and skips `node_modules`.
A symlink that points to a missing file stops the whole upload with `ENOENT` and the file's
path, so a release never ends up with some of its maps missing. Fix or remove the link and run
the upload again. Maps over the size limit are skipped: the CLI names each one and exits with
code 1.

## Tests

Every fix starts with a test that fails on the old code. Tests run under Bun:
`bun run test --project @openperf/sdk --project @openperf/sdk:dom`.

| Area         | How                                                                        | Helpers                                   |
| ------------ | -------------------------------------------------------------------------- | ----------------------------------------- |
| `core`       | Plain unit tests                                                           |                                           |
| `server`     | `initServer` with `dsn: receiver.dsn`, then assert `receiver.readExport()` | `startOtlpReceiver`                       |
| `bun`        | Real `Bun.serve({ port: 0 })` and `fetch` in the test process              | `getBun`, `listenLocally`                 |
| Bun process  | `runProcess` with `bun --preload instrument.ts app`                        | `runProcess`, `bun/libs/testing/fixtures` |
| Node process | Bundle the fixture with `bun build`, then run it with `node --import`      | `runProcess`, `findNode`                  |
| `browser`    | The `@openperf/sdk:dom` project: happy-dom, fake timers, fake fetch        | `createTestClient` and its `readExport`   |
| `cli`        | `runCli` against a local `node:http` server and a temp directory           | `listenLocally`                           |

- One `initServer` per file, because the OpenTelemetry provider is global. A different config
  gets its own file, like `init-server.unsampled.test.ts`.
- The receiver keeps everything a file exported. Find spans and errors by a unique name or
  path, not by index or kind alone.
- Test exits, signals and unhandled rejections in a child process. `readExport` flushes only
  the test process, so the child must send its data itself. Child process tests in a file run
  with `describe.concurrent`.
- Don't race a timer against the SDK's exit. To prove the SDK ends a process, keep the child
  alive longer than `EXIT_FLUSH_TIMEOUT_MS`; to prove it keeps running, let the child print and
  end on its own.
- `bun run test` puts a `node` that runs Bun first on `PATH`. Start real Node with `findNode()`.
- Bundle Node fixtures into `node_modules/.cache` inside this package, with `dependencies`
  external, so Node resolves `import-in-the-middle` and OpenTelemetry.
- Don't assert durations. Assert the cause of a slowdown, or attach a before and after
  measurement to the PR when nothing observable changes.
