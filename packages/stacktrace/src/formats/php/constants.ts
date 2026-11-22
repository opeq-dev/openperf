export const PHP_UNNAMED_CLOSURE = "{closure}";

export const PHP_CLOSURE_PATTERN = /\{closure.*\}$/su;

export const PHP_REPEATED_NAMESPACE_PATTERN = /^(.+)\.([^.]+)\.\1$/u;

export const PHP_LIBRARY_PREFIXES: readonly string[] = [
  "Symfony.",
  "Illuminate.",
  "Laravel.",
  "Doctrine.",
  "GuzzleHttp.",
  "Psr.",
  "Monolog.",
  "Composer.",
  "OpenTelemetry.",
];
