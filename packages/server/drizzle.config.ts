import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: [
    "./src/platform/postgres/schemas/auth-schema.ts",
    "./src/platform/postgres/schemas/organization-schema.ts",
    "./src/platform/postgres/schemas/error-group-schema.ts",
    "./src/platform/postgres/schemas/release-schema.ts",
    "./src/platform/postgres/schemas/alert-schema.ts",
    "./src/platform/postgres/schemas/integration-schema.ts",
    "./src/platform/postgres/schemas/source-control-schema.ts",
    "./src/platform/postgres/schemas/webhook-schema.ts",
  ],
  out: "./src/platform/postgres/migrations",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgresql://openperf:openperf@localhost:5432/openperf",
  },
});
