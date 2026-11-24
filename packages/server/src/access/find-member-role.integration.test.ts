import { afterAll, describe, expect, it } from "bun:test";

import { member } from "../platform/postgres";
import { createTestDatabase, insertTestProject, insertTestUser } from "../testing";
import { findMemberRole } from "./find-member-role";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

describe("findMemberRole", () => {
  it("should return the role of the user in the organization", async () => {
    const [organizationId, otherId, userId] = await Promise.all([
      insertTestProject(database),
      insertTestProject(database),
      insertTestUser(database),
    ]);
    await database.insert(member).values([
      { id: crypto.randomUUID(), organizationId, userId, role: "admin" },
      { id: crypto.randomUUID(), organizationId: otherId, userId, role: "member" },
    ]);

    expect(await findMemberRole({ database, organizationId, userId })).toBe("admin");
  });

  it("should return null when the user is not a member of the organization", async () => {
    const [organizationId, userId] = await Promise.all([
      insertTestProject(database),
      insertTestUser(database),
    ]);

    expect(await findMemberRole({ database, organizationId, userId })).toBeNull();
  });
});
