import { Logo } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function LogoParticles() {
  return (
    <Preview block={true}>
      <Logo.Particles className="h-44 w-full" />
    </Preview>
  );
}
