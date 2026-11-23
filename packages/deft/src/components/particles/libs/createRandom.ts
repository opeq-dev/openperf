export const createRandom = (seed: number) => {
  let state = seed;

  return () => {
    state = (state + 0x6d_2b_79_f5) >>> 0;
    const mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    const spread = mixed ^ (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed));
    return ((spread ^ (spread >>> 14)) >>> 0) / 4_294_967_296;
  };
};
