import type { TestProject } from "vite-plus/test/node";

import { toDsn } from "../libs/api";
import { provision } from "../libs/provision";
import { packSdk, runCompose, stopStack, writeComposeEnv } from "../libs/stack";
import { SERVER_INGEST_ORIGIN } from "./constants";
import "./types";

export default async (project: TestProject) => {
  try {
    await packSdk();
    await runCompose(["up", "--build", "--detach", "--wait"]);
    const context = await provision();
    await writeComposeEnv({
      E2E_SERVER_DSN: toDsn(SERVER_INGEST_ORIGIN, context.ingestKey),
      E2E_RELEASE: context.release,
      E2E_API_TOKEN: context.apiToken,
      E2E_PROJECT_ID: context.projectId,
    });
    await runCompose([
      "--profile",
      "tools",
      "run",
      "--build",
      "--rm",
      "--no-deps",
      "browser-sourcemaps",
    ]);
    await runCompose([
      "--profile",
      "apps",
      "up",
      "--build",
      "--detach",
      "--wait",
      "--force-recreate",
      "node-app",
      "bun-app",
      "browser-app",
    ]);
    project.provide("e2e", context);
  } catch (error) {
    await stopStack();
    throw error;
  }

  return stopStack;
};
