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
      className={cn("h-auto w-full rounded-lg border shadow-lg", "dark:hidden")}
      height={1125}
      src={`/screenshots/${name}-light.webp`}
      width={1800}
    />
    <ImageZoom
      alt={alt}
      className={cn("hidden h-auto w-full rounded-lg border shadow-lg", "dark:block")}
      height={1125}
      src={`/screenshots/${name}-dark.webp`}
      width={1800}
    />
  </figure>
);
