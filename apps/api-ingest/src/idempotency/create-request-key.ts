interface CreateRequestKeyParams {
  body: Uint8Array;
  projectId: string;
  signal: "logs" | "traces";
}

export const createRequestKey = ({ body, projectId, signal }: CreateRequestKeyParams) => {
  return new Bun.CryptoHasher("sha256")
    .update(`${projectId}:${signal}:`)
    .update(body)
    .digest()
    .subarray(0, 8);
};
