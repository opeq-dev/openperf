import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const ListControl = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn(
      "min-w-0",
      "group-data-[layout=inline]/list-item:flex",
      "group-data-[layout=inline]/list-item:w-1/2",
      "group-data-[layout=inline]/list-item:shrink-0",
      "group-data-[layout=inline]/list-item:items-center",
      "group-data-[layout=inline]/list-item:justify-end",
      "group-data-[layout=inline]/list-item:gap-2",
      "group-data-[layout=wrap]/list-item:flex",
      "group-data-[layout=wrap]/list-item:basis-full",
      "group-data-[layout=wrap]/list-item:items-center",
      "group-data-[layout=wrap]/list-item:gap-2",
      "@min-[36rem]:group-data-[layout=inline]/list-item:w-64",
      "@min-[36rem]:group-data-[layout=wrap]/list-item:w-64",
      "@min-[36rem]:group-data-[layout=wrap]/list-item:shrink-0",
      "@min-[36rem]:group-data-[layout=wrap]/list-item:basis-auto",
      "@min-[36rem]:group-data-[layout=wrap]/list-item:justify-end",
      className,
    )}
    data-slot="list-control"
  />
);
