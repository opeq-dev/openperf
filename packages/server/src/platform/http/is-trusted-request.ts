import { readClientAddress } from "./read-client-address";

export const isTrustedRequest = (params: Parameters<typeof readClientAddress>[0]) => {
  const address = readClientAddress(params);
  return address !== null && params.isTrustedProxy(address);
};
