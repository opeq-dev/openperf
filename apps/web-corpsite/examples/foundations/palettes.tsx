import { paletteIds } from "@openperf/deft";

const SAMPLES = paletteIds.flatMap((id) =>
  (["light", "dark"] as const).map((theme) => ({ id, theme })),
);

const SWATCHES = ["bg-inset", "accent-emphasis", "chart-ramp-2", "chart-ramp-3", "chart-ramp-4"];

export default function Palettes() {
  return (
    <div className="grid grid-cols-4 gap-3 font-sans text-body-md">
      {SAMPLES.map((sample) => (
        <div
          className="flex flex-col gap-2 rounded-lg bg-default p-3 text-default shadow-raised"
          data-palette={sample.id}
          data-theme={sample.theme}
          key={`${sample.id}-${sample.theme}`}
        >
          <div className="flex items-baseline justify-between gap-2">
            <code className="font-medium">{sample.id}</code>
            <span className="text-body-sm text-muted">{sample.theme}</span>
          </div>
          <div className="flex gap-1">
            {SWATCHES.map((name) => (
              <span
                className="h-4 flex-1 rounded-xs"
                key={name}
                style={{ background: `var(--${name})` }}
              />
            ))}
          </div>
          <span className="w-fit rounded-sm bg-accent px-2 py-0.5 text-body-sm font-medium text-on-accent">
            Resolve
          </span>
        </div>
      ))}
    </div>
  );
}
