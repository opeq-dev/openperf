import { IconExternalLink } from "@tabler/icons-react";
import { cn } from "cn";
import { DocsDescription, DocsTitle } from "fumadocs-ui/layouts/docs/page";

interface PageHeaderLink {
  href: string;
  label: string;
}

interface PageHeaderProps {
  description?: string;
  links?: PageHeaderLink[];
  section?: string;
  title?: string;
}

export const PageHeader = ({ description, links, section, title }: PageHeaderProps) => (
  <header className="mb-2 flex flex-col gap-2">
    {section && <p className="text-xs font-semibold text-fd-primary">{section}</p>}
    <DocsTitle className="text-3xl tracking-tight">{title}</DocsTitle>
    <DocsDescription className="mb-0 max-w-xl text-base text-fd-foreground/70">
      {description}
    </DocsDescription>
    {links && links.length > 0 && (
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {links.map((link) => (
          <a
            className={cn(
              "inline-flex items-center gap-1 rounded-md border bg-fd-secondary/60 px-2 py-0.5 text-xs font-medium text-fd-muted-foreground transition-colors",
              "hover:text-fd-foreground",
            )}
            href={link.href}
            key={link.href}
            rel="noreferrer"
            target="_blank"
          >
            {link.label}
            <IconExternalLink className="size-3" />
          </a>
        ))}
      </div>
    )}
  </header>
);
