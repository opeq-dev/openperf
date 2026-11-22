export const GO_LOCATION_PATTERN = /^\t(.+?):(\d+)(?:\s+\+0x[0-9a-f]+)?$/su;

export const GO_GOROUTINE_PATTERN = /^goroutine \d+ \[/u;

export const GO_CREATED_BY_PATTERN = /^created by (.+?)(?: in goroutine \d+)?$/u;

export const GO_ARGUMENTS_PATTERN = /\([^()]*\)$/u;

export const GO_LIBRARY_PATH_PATTERN = /\/pkg\/mod\/|\/vendor\/|@v\d/u;

export const GO_RECORDER_PACKAGE_PATTERN =
  /^(?:runtime(?:\/|$)|go\.opentelemetry\.io\/otel(?:\/|$))/u;

export const GO_STANDARD_PACKAGES: ReadonlySet<string> = new Set([
  "archive",
  "bufio",
  "builtin",
  "bytes",
  "cmp",
  "compress",
  "container",
  "context",
  "crypto",
  "database",
  "debug",
  "embed",
  "encoding",
  "errors",
  "expvar",
  "flag",
  "fmt",
  "go",
  "hash",
  "html",
  "image",
  "index",
  "internal",
  "io",
  "iter",
  "log",
  "maps",
  "math",
  "mime",
  "net",
  "os",
  "path",
  "plugin",
  "reflect",
  "regexp",
  "runtime",
  "slices",
  "sort",
  "strconv",
  "strings",
  "structs",
  "sync",
  "syscall",
  "testing",
  "text",
  "time",
  "unicode",
  "unique",
  "unsafe",
  "vendor",
  "weak",
]);
