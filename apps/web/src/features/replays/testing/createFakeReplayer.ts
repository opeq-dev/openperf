import { vi } from "bun:test";

type Listener = (payload?: unknown) => void;

export const createFakeReplayer = () => {
  const players: FakeReplayer[] = [];

  class FakeReplayer {
    currentTime = 0;
    destroy = vi.fn();
    listeners = new Map<string, Listener>();
    off = vi.fn((event: string) => this.listeners.delete(event));
    pause = vi.fn();
    play = vi.fn();
    setConfig = vi.fn();

    constructor(
      readonly events: unknown[],
      readonly config: Record<string, unknown>,
    ) {
      players.push(this);
    }

    emit(event: string, payload?: unknown) {
      this.listeners.get(event)?.(payload);
    }

    getCurrentTime() {
      return this.currentTime;
    }

    on(event: string, listener: Listener) {
      this.listeners.set(event, listener);
    }
  }

  return { players, Replayer: FakeReplayer };
};
