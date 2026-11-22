import { createDatabase, runPostgresMigrations } from "@openperf/server/postgres";

import { readEnvironment } from "../config";

const { client, database } = createDatabase({ url: readEnvironment().DATABASE_URL });

await runPostgresMigrations(database);
await client.close();
