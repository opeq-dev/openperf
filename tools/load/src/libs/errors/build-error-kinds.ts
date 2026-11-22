import type { ErrorKind } from "../../types";

const MODULES = [
  "orders",
  "payments",
  "inventory",
  "shipping",
  "accounts",
  "search",
  "pricing",
  "notifications",
  "reports",
  "sessions",
];

const FAILURES = [
  {
    action: "load",
    type: "TypeError",
    message: "Cannot read properties of undefined (reading 'id')",
  },
  { action: "validate", type: "ValidationError", message: "Expected a positive quantity" },
  {
    action: "reserve",
    type: "RangeError",
    message: "Requested amount exceeds the available stock",
  },
  { action: "charge", type: "TimeoutError", message: "The upstream did not answer in time" },
  { action: "render", type: "SyntaxError", message: "Unexpected end of JSON input" },
];

const SHARED_FRAMES = [
  "runHandler (/app/dist/common/http/run-handler.js:31:18)",
  "withTransaction (/app/dist/common/database/with-transaction.js:22:20)",
  "authorize (/app/dist/common/auth/authorize.js:57:12)",
  "limitRate (/app/dist/common/http/limit-rate.js:44:7)",
  "Layer.handle [as handle_request] (/app/node_modules/express/lib/router/layer.js:95:5)",
  "next (/app/node_modules/express/lib/router/route.js:149:13)",
  "Route.dispatch (/app/node_modules/express/lib/router/route.js:119:3)",
  "Layer.handle [as handle_request] (/app/node_modules/express/lib/router/layer.js:95:5)",
  "/app/node_modules/express/lib/router/index.js:284:15",
  "Function.process_params (/app/node_modules/express/lib/router/index.js:346:12)",
  "next (/app/node_modules/express/lib/router/index.js:280:10)",
  "jsonParser (/app/node_modules/body-parser/lib/types/json.js:113:7)",
  "Layer.handle [as handle_request] (/app/node_modules/express/lib/router/layer.js:95:5)",
  "trim_prefix (/app/node_modules/express/lib/router/index.js:328:13)",
  "Function.handle (/app/node_modules/express/lib/router/index.js:175:3)",
  "Server.emit (node:events:518:28)",
  "parserOnIncoming (node:_http_server:1153:12)",
  "HTTPParser.parserOnHeadersComplete (node:_http_common:117:17)",
];

export const buildErrorKinds = (): ErrorKind[] =>
  MODULES.flatMap((module) =>
    FAILURES.map(({ action, message, type }) => ({
      type,
      message: `${message} in ${module}`,
      stacktrace: [
        `${type}: ${message} in ${module}`,
        ...[
          `${action}Record (/app/dist/features/${module}/${action}-record.js:42:17)`,
          `Service.${action} (/app/dist/features/${module}/${module}.service.js:118:24)`,
          `Controller.handle (/app/dist/features/${module}/${module}.controller.js:27:33)`,
          ...SHARED_FRAMES,
        ].map((frame) => `    at ${frame}`),
      ].join("\n"),
    })),
  );
