import { PgBoss } from "pg-boss";

export const testBoss = new PgBoss("postgresql://test:test@127.0.0.1:1/test");
