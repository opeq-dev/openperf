export { addBreadcrumb, captureException, flush, setTag, setUser, startSpan } from "./api";
export { INSTRUMENTATION_SCOPE, SDK_VERSION } from "./constants";
export { compactAttributes } from "./libs/attributes";
export { getClient, setClient } from "./libs/client";
export { buildExceptionAttributes } from "./libs/errors";
export { createHexId } from "./libs/ids";
export { resolveOptions } from "./libs/options";
export { isWrapped, unwrapProperty, wrapProperty } from "./libs/patch";
export { Scope } from "./libs/scope";
export { isThenable, runInSpan } from "./libs/spans";
export type {
  Attributes,
  Breadcrumb,
  BreadcrumbLevel,
  BreadcrumbRecord,
  CaptureContext,
  Client,
  Env,
  InitOptions,
  Primitive,
  ResolvedOptions,
  Span,
  StartSpanOptions,
  User,
} from "./types";
