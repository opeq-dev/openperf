export const isInsideMark = (x: number, y: number) => {
  const cornerX = Math.min(Math.max(x, 6), 34);
  const cornerY = Math.min(Math.max(y, 6), 34);
  const inSquare =
    x >= 0 && x <= 40 && y >= 0 && y <= 40 && Math.hypot(x - cornerX, y - cornerY) <= 6;
  const inHole = Math.hypot(x - 20, y - 20) < 10;
  const inSlot = x + y > 36 && x + y < 44 && x > y;
  const inCut = x - y > 32.379;

  return inSquare && !inHole && !inSlot && !inCut;
};
