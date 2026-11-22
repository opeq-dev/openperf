# Fixtures

Stack traces as each runtime prints them, captured on 2026-11-20. Only file paths were shortened.

| Directory | Source                                                                                                      |
| --------- | ----------------------------------------------------------------------------------------------------------- |
| `go`      | `exception.stacktrace` from `go.opentelemetry.io/otel/sdk` 1.47.0 on Go 1.26, with and without `-trimpath`. |
| `java`    | `Throwable.printStackTrace()` on OpenJDK 24.                                                                |
| `php`     | `StackTraceFormatter` of the OpenTelemetry PHP SDK on PHP 8.3 (`*-83`) and 8.4 (`*-84`).                    |
| `python`  | `traceback.format_exc()` on Python 3.9.                                                                     |
| `ruby`    | `Exception#full_message(highlight: false, order: :top)` on Ruby 2.6 (`*-26`) and 3.4 (`*-34`).              |
