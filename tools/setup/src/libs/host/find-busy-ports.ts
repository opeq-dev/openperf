const isPortBusy = (port: number) => {
  try {
    Bun.listen({ hostname: "0.0.0.0", port, socket: { data: () => undefined } }).stop();

    return false;
  } catch (error) {
    return error instanceof Error && "code" in error && error.code === "EADDRINUSE";
  }
};

export const findBusyPorts = (ports: number[]) => ports.filter((port) => isPortBusy(port));
