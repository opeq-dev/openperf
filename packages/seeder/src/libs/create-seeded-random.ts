export const createSeededRandom = (seed: string) => {
  let state = Bun.hash.crc32(seed);

  return () => {
    state = Math.imul(state + 0x6d_2b_79_f5, 1);
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
};
