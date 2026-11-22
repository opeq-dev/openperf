import { defineConfig } from "@hey-api/openapi-ts";

export default defineConfig({
  input: "./openapi.json",
  output: { path: "src/libs/api/generated" },
  parser: {
    filters: {
      operations: {
        include: [
          "/^[A-Z]+ \\/api\\/v1\\//",
          "GET /api/auth/auth-methods",
          "GET /api/auth/get-session",
          "GET /api/auth/organization/list",
          "POST /api/auth/organization/check-slug",
          "POST /api/auth/organization/create",
          "POST /api/auth/organization/set-active",
        ],
      },
    },
  },
  plugins: [
    { name: "@hey-api/client-fetch", runtimeConfigPath: "./src/libs/api/createClientConfig" },
    { name: "@tanstack/react-query", mutationOptions: false },
    "zod",
  ],
});
