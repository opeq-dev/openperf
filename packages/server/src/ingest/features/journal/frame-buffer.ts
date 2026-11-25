import { FRAME_BUFFER_BYTES, FRAME_BUFFER_KEEP_BYTES, FRAME_HEADER_BYTES } from "./constants";
import { writeFrameHeader } from "./write-frame-header";

interface WriteParams {
  count: number;
  enqueuedAt: number;
  key?: Uint8Array | undefined;
  write: (emit: (row: Record<string, unknown>) => void) => void;
}

const LINE_FEED = 10;

const UTF8_MAX_BYTES_PER_UNIT = 3;

export class FrameBuffer {
  private buffer = Buffer.allocUnsafeSlow(FRAME_BUFFER_BYTES);
  size = 0;

  private reserve(needed: number, used: number) {
    if (needed <= this.buffer.byteLength) {
      return;
    }

    const grown = Buffer.allocUnsafeSlow(Math.max(needed, this.buffer.byteLength * 2));

    this.buffer.copy(grown, 0, 0, used);
    this.buffer = grown;
  }

  write({ count, write, key, enqueuedAt }: WriteParams) {
    const payload = this.size + FRAME_HEADER_BYTES;
    let end = payload;

    this.reserve(end, this.size);

    write((row) => {
      const text = JSON.stringify(row);

      this.reserve(end + text.length * UTF8_MAX_BYTES_PER_UNIT + 1, end);
      end += this.buffer.write(text, end);
      this.buffer[end] = LINE_FEED;
      end += 1;
    });

    writeFrameHeader({
      key,
      enqueuedAt,
      target: this.buffer,
      offset: this.size,
      size: end - payload,
      rows: count,
    });

    this.size = end;

    return end - payload;
  }

  truncate(size: number) {
    this.size = size;
  }

  read() {
    return this.buffer.subarray(0, this.size);
  }

  clear(keepBytes = FRAME_BUFFER_KEEP_BYTES) {
    this.size = 0;

    if (this.buffer.byteLength > keepBytes) {
      this.buffer = Buffer.allocUnsafeSlow(FRAME_BUFFER_BYTES);
    }
  }
}
