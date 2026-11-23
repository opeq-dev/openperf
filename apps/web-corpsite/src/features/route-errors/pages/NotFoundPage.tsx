import { Logo } from "@openperf/deft";
import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { buttonVariants } from "fumadocs-ui/components/ui/button";

import { SiteLayout } from "@/components/site-layout";

export const NotFoundPage = () => (
  <SiteLayout>
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <Logo.Particles className="h-44 w-full max-w-2xl text-fd-primary" />
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="max-w-md text-fd-muted-foreground">
        The link may be broken, or the page was moved or deleted.
      </p>
      <Link className={cn(buttonVariants({ variant: "primary" }), "mt-2 px-4")} to="/">
        Back to home
      </Link>
    </div>
  </SiteLayout>
);
