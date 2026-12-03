import { PRESET_MEMORY_BYTES } from "../../constants";
import type { Preset } from "../../types";

export const choosePreset = (memoryBytes: number): Preset | undefined => {
  if (memoryBytes >= PRESET_MEMORY_BYTES.prod) {
    return "prod";
  }

  return memoryBytes >= PRESET_MEMORY_BYTES.dev ? "dev" : undefined;
};
