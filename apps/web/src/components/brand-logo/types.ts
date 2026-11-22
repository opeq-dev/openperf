import type { ComponentType, SVGProps } from "react";

export type BrandLogoSource = { dark: LogoComponent; light: LogoComponent } | LogoComponent;

type LogoComponent = ComponentType<SVGProps<SVGSVGElement>>;
