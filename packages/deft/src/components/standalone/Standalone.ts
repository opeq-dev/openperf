import { StandaloneBody } from "./StandaloneBody";
import { StandaloneCorner } from "./StandaloneCorner";
import { StandaloneHeader } from "./StandaloneHeader";
import { StandaloneHeading } from "./StandaloneHeading";
import { StandaloneLogo } from "./StandaloneLogo";
import { StandalonePanel } from "./StandalonePanel";
import { StandaloneRoot } from "./StandaloneRoot";

export const Standalone = {
  Body: StandaloneBody,
  Corner: StandaloneCorner,
  Header: StandaloneHeader,
  Heading: StandaloneHeading,
  Logo: StandaloneLogo,
  Panel: StandalonePanel,
  Root: StandaloneRoot,
} as const;
