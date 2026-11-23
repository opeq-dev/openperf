import { basePalette, getContrast, type PaletteTokens } from "@openperf/deft";

import type { ColorToken } from "./types";

interface ColorTokensProps {
  tokens: ColorToken[];
}

const THEMES = [
  ["light", basePalette.light],
  ["dark", basePalette.dark],
] as const;

const ContrastLabel = ({ ratio }: { ratio?: number }) =>
  ratio === undefined ? null : (
    <span className={ratio < 4.5 ? "text-warning" : "text-muted"}>{ratio.toFixed(1)}:1</span>
  );

const Swatch = ({
  palette,
  theme,
  token,
}: {
  palette: PaletteTokens;
  theme: (typeof THEMES)[number][0];
  token: ColorToken;
}) => (
  <div className="flex flex-col gap-1 bg-default p-2" data-theme={theme}>
    <div
      className="flex h-10 items-center justify-center rounded-sm text-body-md font-semibold shadow-raised"
      style={
        token.contrastOn
          ? { background: `var(--${token.contrastOn})`, color: `var(--${token.name})` }
          : { background: `var(--${token.name})` }
      }
    >
      {token.contrastOn && "Aa"}
    </div>
    <div className="flex justify-between text-body-md text-subtle tabular-nums">
      <span>{palette[token.name]}</span>
      <ContrastLabel
        ratio={
          token.contrastOn ? getContrast(palette[token.name], palette[token.contrastOn]) : undefined
        }
      />
    </div>
  </div>
);

export const ColorTokens = ({ tokens }: ColorTokensProps) => (
  <div className="flex flex-col bg-default font-sans text-body-md text-default">
    {tokens.map((token) => (
      <div className="grid grid-cols-4 items-center gap-3 py-1" key={token.name}>
        {THEMES.map(([theme, palette]) => (
          <Swatch key={theme} palette={palette} theme={theme} token={token} />
        ))}
        <div className="col-span-2 flex flex-col gap-0.5">
          <code className="font-medium">{token.name}</code>
          <span className="text-body-md text-muted">
            <code>{token.utility}</code> · {token.usage}
          </span>
        </div>
      </div>
    ))}
  </div>
);
