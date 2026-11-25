import { readContentLength } from "./read-content-length";

export interface InFlightReservation {
  adjust(actualBytes: number): boolean;
  release(): void;
}

const noopReservation: InFlightReservation = {
  adjust: () => true,
  release: () => undefined,
};

export class InFlightBytes {
  private current = 0;

  constructor(private readonly maxBytes: number) {}

  reserve(request: Request): InFlightReservation | null {
    if (this.maxBytes === 0) {
      return noopReservation;
    }

    if (this.current >= this.maxBytes) {
      return null;
    }

    const estimated = readContentLength(request) ?? 0;

    if (this.current + estimated > this.maxBytes) {
      return null;
    }

    let held = estimated;
    let released = false;

    this.current += held;

    return {
      adjust: (actualBytes) => {
        if (released) {
          return false;
        }

        const delta = actualBytes - held;

        if (this.current + delta > this.maxBytes) {
          return false;
        }

        this.current += delta;
        held = actualBytes;

        return true;
      },
      release: () => {
        if (!released) {
          released = true;
          this.current -= held;
          held = 0;
        }
      },
    };
  }
}
