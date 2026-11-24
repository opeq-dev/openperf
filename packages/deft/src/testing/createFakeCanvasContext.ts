import { vi } from "bun:test";

const isCanvasContext = (value: object): value is CanvasRenderingContext2D => {
  return ["arc", "beginPath", "clearRect", "fill", "setTransform"].every((key) => key in value);
};

export const createFakeCanvasContext = () => {
  const alphas: number[] = [];
  const calls = {
    arc: vi.fn<CanvasRenderingContext2D["arc"]>(),
    beginPath: vi.fn<CanvasRenderingContext2D["beginPath"]>(),
    clearRect: vi.fn<CanvasRenderingContext2D["clearRect"]>(),
    setTransform: vi.fn<(...matrix: number[]) => void>(),
  };
  const context = {
    ...calls,
    fill: () => {
      alphas.push(context.globalAlpha);
    },
    globalAlpha: 1,
  };

  if (!isCanvasContext(context)) {
    throw new Error("Expected a fake canvas context");
  }

  return { ...calls, alphas, context };
};
