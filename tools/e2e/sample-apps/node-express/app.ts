import { captureException, flush } from "@openperf/sdk/node";
import express from "express";
import pino from "pino";

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "traceparent, tracestate",
};
const logger = pino();
const app = express();

app.get("/health", (_request, response) => {
  response.sendStatus(204);
});

app.options("/users/:id", (_request, response) => {
  response.set(cors).sendStatus(204);
});

app.get("/users/:id", (request, response) => {
  response.set(cors).json({ id: request.params.id });
});

app.get("/error/:id", (request, response) => {
  captureException(new Error(`node captured ${request.params.id}`));
  response.sendStatus(204);
});

app.get("/throw/:id", (request) => {
  throw new Error(`node thrown ${request.params.id}`);
});

app.get("/log/:id", (request, response) => {
  logger.info(`node log ${request.params.id}`);
  response.sendStatus(204);
});

app.get("/chain", async (_request, response) => {
  const upstream = await fetch(`${process.env.BUN_APP_URL}/ok`);
  response.json(await upstream.json());
});

app.post("/flush", async (_request, response) => {
  await flush();
  response.sendStatus(204);
});

app.listen(3000);
