const express = require("express");

const app = express();
app.get("/orders/:id", (request, response) => {
  response.json({ id: request.params.id });
});

const server = app.listen(0, () => {
  void fetch(`http://localhost:${server.address().port}/orders/7`).finally(() => server.close());
});
