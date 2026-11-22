import { type HTMLAttributes, type ReactNode, useId } from "react";

import { cn } from "../../libs/tailwind";

export interface PropertySectionProps extends HTMLAttributes<HTMLElement> {
  heading: ReactNode;
}

export const PropertySection = ({
  children,
  className,
  heading,
  ...props
}: PropertySectionProps) => {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      {...props}
      className={cn("-mx-1.5 flex min-w-0 flex-col", className)}
      data-slot="property-section"
    >
      <h2 className="mb-1 px-1.5 text-body-md text-muted" id={headingId}>
        {heading}
      </h2>
      {children}
    </section>
  );
};
