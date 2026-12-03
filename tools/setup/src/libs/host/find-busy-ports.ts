const isPortBusy = async (port: number) => {
  try {
    const socket = await Bun.connect({
      hostname: "127.0.0.1",
      port,
      socket: { data: () => undefined },
    });
    socket.end();

    return true;
  } catch {
    return false;
  }
};

export const findBusyPorts = async (ports: number[]) => {
  const busy = await Promise.all(ports.map((port) => isPortBusy(port)));

  return ports.filter((_, index) => busy[index]);
};
