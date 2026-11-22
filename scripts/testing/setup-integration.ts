import setupApiIngest from "../../apps/api-ingest/src/testing/setup-integration";
import setupApi from "../../apps/api/src/testing/setup-integration";
import setupMcp from "../../apps/mcp/src/testing/setup-integration";
import setupServer from "../../packages/server/src/testing/setup-integration";

export default async () => {
  await Promise.all([setupServer(), setupApi(), setupApiIngest(), setupMcp()]);
};
