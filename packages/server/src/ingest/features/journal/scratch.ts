export class Scratch {
  private buffer = Buffer.alloc(0);
  private used = 0;

  constructor(private readonly limit: number) {}

  take(length: number) {
    if (this.used + length > this.buffer.byteLength) {
      this.buffer = Buffer.allocUnsafeSlow(
        Math.max(length, this.buffer.byteLength === 0 ? 0 : this.limit),
      );
      this.used = 0;
    }

    this.used += length;

    return this.buffer.subarray(this.used - length, this.used);
  }

  join(views: readonly Uint8Array[]) {
    const [first] = views;

    const packable = views.every((view, index) => {
      const previous = views[index - 1];

      return (
        view.buffer === this.buffer.buffer &&
        (!previous || view.byteOffset >= previous.byteOffset + previous.byteLength)
      );
    });

    if (!first || !packable) {
      return Buffer.concat(views);
    }

    const end = views.reduce((offset, view) => {
      this.buffer.copyWithin(offset, view.byteOffset, view.byteOffset + view.byteLength);
      return offset + view.byteLength;
    }, first.byteOffset);

    return this.buffer.subarray(first.byteOffset, end);
  }

  reset() {
    this.used = 0;
  }

  release() {
    this.buffer = Buffer.alloc(0);
    this.used = 0;
  }
}
