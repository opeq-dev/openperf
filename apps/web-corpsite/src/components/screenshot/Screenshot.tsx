import { cn } from "cn";
import { ImageZoom } from "fumadocs-ui/components/image-zoom";

interface ScreenshotProps {
  alt: string;
  name: string;
}

export const Screenshot = ({ alt, name }: ScreenshotProps) => (
  <figure
    className={cn(
      "not-prose my-6 rounded-xl border p-3",
      "bg-size-[14px_14px]",
      "bg-[radial-gradient(circle_at_center,var(--color-fd-border)_1px,transparent_1.5px)]",
      "md:p-5",
    )}
  >
    <ImageZoom
      alt={alt}
      className={cn("w-full rounded-lg border shadow-lg", "dark:hidden")}
      src={`/screenshots/${name}-light.webp`}
    />
    <ImageZoom
      alt={alt}
      className={cn("hidden w-full rounded-lg border shadow-lg", "dark:block")}
      src={`/screenshots/${name}-dark.webp`}
    />
  </figure>
);
