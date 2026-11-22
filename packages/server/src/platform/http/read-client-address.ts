interface ReadClientAddressParams {
  isTrustedProxy: (address: string) => boolean;
  request: Request;
  server: Pick<Bun.Server<undefined>, "requestIP">;
}

export const readClientAddress = ({
  request,
  server,
  isTrustedProxy,
}: ReadClientAddressParams): null | string => {
  const socket = server.requestIP(request)?.address;

  const chain = socket
    ? [
        socket,
        ...(request.headers.get("x-forwarded-for") ?? "")
          .split(",")
          .map((address) => address.trim())
          .filter(Boolean)
          .toReversed(),
      ]
    : [];

  return (
    chain.find((address, index) => index === chain.length - 1 || !isTrustedProxy(address)) ?? null
  );
};
