import { cn } from "cn";

interface RecordingProps {
  label: string;
  name: string;
}

const THEMES = [
  { name: "light", className: "dark:hidden" },
  { name: "dark", className: "hidden dark:block" },
];

export const Recording = ({ label, name }: RecordingProps) => (
  <figure className="not-prose my-6">
    {THEMES.map((theme) => (
      <video
        aria-label={label}
        autoPlay={true}
        className={cn("h-auto w-full rounded-xl border shadow-lg", theme.className)}
        controls={true}
        height={820}
        key={theme.name}
        loop={true}
        muted={true}
        playsInline={true}
        width={1200}
      >
        <source src={`/recordings/${name}-${theme.name}.webm`} type="video/webm" />
        <source src={`/recordings/${name}-${theme.name}.mp4`} type="video/mp4" />
      </video>
    ))}
  </figure>
);
