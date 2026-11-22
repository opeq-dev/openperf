import { integration } from "@openperf/server/postgres";
import { createTestDatabase } from "@openperf/server/testing";
import { and, eq, inArray } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vite-plus/test";

import { ENVIRONMENT, type Environment } from "../../config";
import {
  addTestMember,
  bindTestRequest,
  createTestApp,
  createTestTenant,
  insertTestIntegrationConnection,
  TEST_API_DATABASE_URL,
} from "../../testing";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);

afterAll(async () => {
  await app.close();
  await client.close();
});

const owner = await createTestTenant(app);
const outsider = await createTestTenant(app);
const teammate = await addTestMember({ app, owner, role: "member" });

const expiredReply = "This link has expired. Create a new one in OpenPerf.";

const receive = async (payload: object) =>
  (
    await bindTestRequest({
      app,
      headers: {
        "x-telegram-bot-api-secret-token":
          app.get<Environment>(ENVIRONMENT).TELEGRAM_WEBHOOK_SECRET ?? "",
      },
    })({ method: "POST", url: "/api/v1/integrations/telegram/webhook", payload })
  ).json<{ text?: string }>();

const createChatId = () => -Math.floor(Math.random() * 1e12) - 1;

const sendStart = (chatId: number, token: string) =>
  receive({
    message: { chat: { id: chatId, type: "group", title: "Ops" }, text: `/start ${token}` },
  });

const findChats = (externalIds: number[]) =>
  database
    .select()
    .from(integration)
    .where(
      and(
        eq(integration.provider, "telegram"),
        inArray(integration.externalId, externalIds.map(String)),
      ),
    );

const insertChat = async (organizationId: string, chatId: number) => {
  const [created] = await database
    .insert(integration)
    .values({
      organizationId,
      provider: "telegram",
      name: "Ops",
      externalId: String(chatId),
      credentials: "unused",
    })
    .returning({ id: integration.id });

  return created?.id;
};

describe("telegram inbound events", () => {
  it("should link a chat from a start command and refuse to replay the token", async () => {
    const chatId = createChatId();
    const token = await insertTestIntegrationConnection({
      database,
      organizationId: owner.organizationId,
      userId: owner.userId,
      provider: "telegram",
    });
    expect((await sendStart(chatId, token)).text).toMatch(/^Connected to /u);
    expect(await sendStart(chatId, token)).toMatchObject({ text: expiredReply });
    expect(await findChats([chatId])).toMatchObject([
      { organizationId: owner.organizationId, connectedBy: owner.userId, name: "Ops" },
    ]);
  });

  it.each([
    { label: "an expired token", provider: "telegram", expiresAt: new Date(Date.now() - 1000) },
    { label: "a token of another provider", provider: "slack", expiresAt: undefined },
  ] as const)("should not link a chat with $label", async (row) => {
    const chatId = createChatId();
    const token = await insertTestIntegrationConnection({
      database,
      organizationId: owner.organizationId,
      userId: owner.userId,
      provider: row.provider,
      ...(row.expiresAt ? { expiresAt: row.expiresAt } : {}),
    });
    expect(await sendStart(chatId, token)).toMatchObject({ text: expiredReply });
    expect(await findChats([chatId])).toEqual([]);
  });

  it("should not link a chat for a user without write access", async () => {
    const chatId = createChatId();
    const token = await insertTestIntegrationConnection({
      database,
      organizationId: owner.organizationId,
      userId: teammate.userId,
      provider: "telegram",
    });
    expect(await sendStart(chatId, token)).toMatchObject({ text: expiredReply });
    expect(await findChats([chatId])).toEqual([]);
  });

  it("should move a migrated chat and drop the duplicate where the new chat exists", async () => {
    const from = createChatId();
    const to = createChatId();
    await insertChat(owner.organizationId, from);
    const kept = await insertChat(owner.organizationId, to);
    const moved = await insertChat(outsider.organizationId, from);
    await receive({ message: { chat: { id: from, type: "group" }, migrate_to_chat_id: to } });
    const chats = await findChats([from, to]);
    expect(chats).toHaveLength(2);
    expect(chats.find((chat) => chat.id === kept)).toMatchObject({
      organizationId: owner.organizationId,
      externalId: String(to),
    });
    expect(chats.find((chat) => chat.id === moved)).toMatchObject({
      organizationId: outsider.organizationId,
      externalId: String(to),
    });
    expect(chats.find((chat) => chat.id === moved)?.credentials).not.toBe("unused");
  });

  it("should mark a chat failed when the bot is removed and active when it returns", async () => {
    const chatId = createChatId();
    await insertChat(owner.organizationId, chatId);
    const setMemberStatus = (status: string) =>
      receive({
        my_chat_member: { chat: { id: chatId, type: "group" }, new_chat_member: { status } },
      });
    await setMemberStatus("left");
    expect(await findChats([chatId])).toMatchObject([
      { status: "error", lastError: "The bot was removed from the chat" },
    ]);
    expect((await findChats([chatId]))[0]?.lastErrorAt).toBeInstanceOf(Date);
    await setMemberStatus("member");
    expect(await findChats([chatId])).toMatchObject([
      { status: "active", lastError: null, lastErrorAt: null },
    ]);
  });
});
