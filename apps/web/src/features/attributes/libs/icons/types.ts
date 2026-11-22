import type { ComponentType } from "react";

export type BrandIcon = ComponentType<{ className?: string }>;

export type BrandMatcher = [pattern: RegExp, icon: BrandIcon];
