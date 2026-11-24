import { onTestFinished } from "bun:test";

export const hideWindow = () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "window");

  Reflect.deleteProperty(globalThis, "window");
  onTestFinished(() => {
    if (descriptor) {
      Object.defineProperty(globalThis, "window", descriptor);
    }
  });
};
