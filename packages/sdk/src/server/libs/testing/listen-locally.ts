import { once } from "node:events";
import type { Server } from "node:http";

export const listenLocally = async (server: Server): Promise<URL> => {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();

  if (typeof address !== "object" || address === null) {
    throw new Error("The server is not listening on a port");
  }

  return new URL(`http://127.0.0.1:${address.port}/`);
};
