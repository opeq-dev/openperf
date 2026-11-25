export class KeySet {
  private slots = new Uint32Array(2048);
  size = 0;

  private locate(high: number, low: number) {
    const mask = this.slots.length / 2 - 1;
    let slot = (Math.imul(high, 0x9e_37_79_b1) ^ low) & mask;

    while (
      (this.slots[slot * 2] !== 0 || this.slots[slot * 2 + 1] !== 0) &&
      (this.slots[slot * 2] !== high || this.slots[slot * 2 + 1] !== low)
    ) {
      slot = (slot + 1) & mask;
    }

    return slot * 2;
  }

  private grow() {
    const previous = this.slots;

    this.slots = new Uint32Array(previous.length * 2);
    this.size = 0;

    for (let index = 0; index < previous.length; index += 2) {
      const high = previous[index] ?? 0;
      const low = previous[index + 1] ?? 0;

      if (high !== 0 || low !== 0) {
        this.add(high, low);
      }
    }
  }

  has(high: number, low: number) {
    const index = this.locate(high, low);

    return this.slots[index] !== 0 || this.slots[index + 1] !== 0;
  }

  add(high: number, low: number) {
    const index = this.locate(high, low);

    if (this.slots[index] !== 0 || this.slots[index + 1] !== 0) {
      return;
    }

    this.slots[index] = high;
    this.slots[index + 1] = low;
    this.size += 1;

    if (this.size * 8 >= this.slots.length * 3) {
      this.grow();
    }
  }
}
