import { cn } from "@/libs/tailwind";

import type { BrandLogoSource } from "./types";

interface BrandLogoProps {
  className?: string;
  logo: BrandLogoSource;
}

export const BrandLogo = ({ className, logo: Logo }: BrandLogoProps) => {
  if (!("light" in Logo)) {
    return <Logo aria-hidden={true} className={className} />;
  }

  return (
    <>
      <Logo.light aria-hidden={true} className={cn("dark:hidden", className)} />
      <Logo.dark aria-hidden={true} className={cn("hidden", "dark:block", className)} />
    </>
  );
};
