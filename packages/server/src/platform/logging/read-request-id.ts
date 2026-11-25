import { createUlid } from "../id";
import { REQUEST_ID_PATTERN } from "./constants";

interface ReadRequestIdParams {
  address: string | undefined;
  header: unknown;
  isTrustedProxy: (address: string) => boolean;
}

export const readRequestId = ({ address, header, isTrustedProxy }: ReadRequestIdParams) => {
  return address !== undefined &&
    isTrustedProxy(address) &&
    typeof header === "string" &&
    REQUEST_ID_PATTERN.test(header)
    ? header
    : createUlid();
};
