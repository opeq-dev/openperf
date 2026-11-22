export const getMaxShare = (shares: readonly number[]) => Math.max(...shares, 0.0001);
