export {
  addBreadcrumb,
  type Breadcrumb,
  type BreadcrumbLevel,
  type CaptureContext,
  captureException,
  flush,
  type Primitive,
  SDK_VERSION,
  setTag,
  setUser,
  type Span,
  startSpan,
  type StartSpanOptions,
  type User,
} from "../core";
export { init } from "./init";
export type { ReplayOptions } from "./libs/replay";
export type {
  CapturedError,
  BrowserInitOptions as InitOptions,
  TextPattern,
  TracePropagationTarget,
} from "./types";
