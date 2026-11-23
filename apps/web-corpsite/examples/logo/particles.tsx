import { Logo } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function LogoParticles() {
  return (
    <Preview block={true}>
      <Logo.Particles className="h-44 w-full" />
    </Preview>
  );
}
