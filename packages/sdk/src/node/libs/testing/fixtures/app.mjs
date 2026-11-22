import { once } from "node:events";

import express from "express";

import { greet } from "./greet.mjs";

const app = express();
app.get("/users/:id", (request, response) => {
  response.json({ greeting: greet(request.params.id) });
});

const server = app.listen(0);
await once(server, "listening");
await fetch(`http://localhost:${server.address().port}/users/1`);
server.close();
