import { timingSafeEqual } from "node:crypto";

interface IsSecretMatchParams {
  expected: string;
  received: unknown;
}

export const isSecretMatch = (params: IsSecretMatchParams) => {
  const expected = Buffer.from(params.expected);
  const received = Buffer.from(typeof params.received === "string" ? params.received : "");

  return (
    expected.length > 0 &&
    expected.length === received.length &&
    timingSafeEqual(expected, received)
  );
};
