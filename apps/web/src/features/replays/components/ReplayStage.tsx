import "@rrweb/replay/dist/style.css";
import { Spinner } from "@openperf/deft";
import type { Ref } from "react";

import { cn } from "@/libs/tailwind";

interface ReplayStageProps {
  pending: boolean;
  ratio: number;
  ref: Ref<HTMLDivElement>;
  rootRef: Ref<HTMLDivElement>;
  size: { height: number; width: number };
  viewport: { height: number; width: number };
}

export const ReplayStage = ({ pending, ratio, ref, rootRef, size, viewport }: ReplayStageProps) => (
  <div
    className={cn(
      "relative overflow-hidden bg-inset",
      "max-h-[70svh]",
      "group-[:fullscreen]/player:aspect-auto!",
      "group-[:fullscreen]/player:max-h-none",
      "group-[:fullscreen]/player:flex-1",
    )}
    ref={ref}
    style={{ aspectRatio: ratio }}
  >
    <div
      className="absolute top-1/2 left-1/2 origin-center"
      ref={rootRef}
      style={{
        height: viewport.height,
        width: viewport.width,
        transform: `translate(-50%, -50%) scale(${
          viewport.width > 0 && size.width > 0
            ? Math.min(size.width / viewport.width, size.height / viewport.height)
            : 1
        })`,
      }}
    />
    {pending && (
      <div className="absolute inset-0 grid place-items-center">
        <Spinner.Root />
      </div>
    )}
  </div>
);
