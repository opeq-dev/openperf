import type { FastifyReply } from "fastify";

export const sendImage = (reply: FastifyReply, content: Buffer) =>
  reply
    .type("image/webp")
    .header("cache-control", "public, max-age=31536000, immutable")
    .header("x-content-type-options", "nosniff")
    .send(content);
