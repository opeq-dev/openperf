import { once } from "node:events";

import express from "express";

import { captureException, flush } from "../../../../node";

const app = express();
app.get("/users/:id", (_request, response) => {
  captureException(new Error("profile is incomplete"));
  response.sendStatus(204);
});

const server = app.listen(0);
await once(server, "listening");
const address = server.address();
await fetch(
  `http://localhost:${typeof address === "object" && address ? address.port : 0}/users/1`,
);
server.close();
await flush();
