export type Attributes = Record<string, Primitive>;

export interface Breadcrumb {
  /** What kind of step it is, such as `auth` or `ui.click`. */
  category: string;
  /** Details of the step. Empty strings are dropped. */
  data?: Attributes;
  /** @default "info" */
  level?: BreadcrumbLevel;
  message?: string;
}

export type BreadcrumbLevel = "debug" | "error" | "fatal" | "info" | "trace" | "warn";

export interface BreadcrumbRecord {
  category: string;
  data: Attributes;
  level: BreadcrumbLevel;
  message?: string;
  timestamp: string;
}

export interface CaptureContext {
  /** Groups all errors with the same value together, instead of by type and stack. */
  fingerprint?: string;
  /**
   * Whether the app caught the error itself.
   *
   * @default true
   */
  handled?: boolean;
}

export interface Client {
  addBreadcrumb(breadcrumb: Breadcrumb): void;
  captureException(error: unknown, context: CaptureContext): void;
  flush(): Promise<void>;
  setTag(key: string, value: Primitive): void;
  setUser(user: null | User): void;
  startSpan<T>(options: StartSpanOptions, callback: (span: Span) => PromiseLike<T>): Promise<T>;
  startSpan<T>(options: StartSpanOptions, callback: (span: Span) => T): T;
}

export interface Dsn {
  endpoint: string;
  token: string;
}

export type Env = Record<string, string | undefined>;

export interface InitOptions {
  /** The project DSN, `https://opf_…@host`. Falls back to `OPENPERF_DSN` on Node.js and Bun. */
  dsn?: string;
  /**
   * The deployment environment, such as `production` or `staging`. Falls back to
   * `OPENPERF_ENVIRONMENT` on Node.js and Bun.
   */
  environment?: string;
  /**
   * The release version, needed for source maps. Falls back to `OPENPERF_RELEASE` on Node.js and
   * Bun.
   */
  release?: string;
  /**
   * Share of traces to send, from `0` to `1`. Uncaught errors and `captureException` calls are
   * always sent.
   *
   * @default 1
   */
  tracesSampleRate?: number;
}

export type Primitive = boolean | number | string;

export interface ResolvedOptions extends Dsn {
  environment: string | undefined;
  release: string | undefined;
  tracesSampleRate: number;
}

export interface Span {
  setAttribute(key: string, value: Primitive): void;
}

export interface StartSpanOptions {
  attributes?: Attributes;
  /** What the span does, such as `charge card`. */
  name: string;
  /** The kind of operation, such as `payment` or `db.query`. */
  op?: string;
}

export interface User {
  /** The URL of the user's picture, shown next to their name. Only `http` and `https` are shown. */
  avatar?: string;
  email?: string;
  id?: string;
  name?: string;
  /**
   * The URL of the user's page in your own product, such as an admin profile. Only `http` and
   * `https` are linked.
   */
  url?: string;
}
