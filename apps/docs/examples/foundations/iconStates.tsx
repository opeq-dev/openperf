import { IconBug, IconCircleArrowUp, IconCircleCheck, IconCircleDot } from "@tabler/icons-react";

const STATES = [
  { label: "Resting", className: "size-4 text-icon", token: "text-icon", icon: IconBug },
  {
    label: "Hover / current",
    className: "size-4 text-default",
    token: "text-default",
    icon: IconBug,
  },
  {
    label: "Unresolved",
    className: "size-4 text-warning",
    token: "text-warning",
    icon: IconCircleDot,
  },
  {
    label: "Regressed",
    className: "size-4 text-danger",
    token: "text-danger",
    icon: IconCircleArrowUp,
  },
  {
    label: "Resolved",
    className: "size-4 text-success",
    token: "text-success",
    icon: IconCircleCheck,
  },
];

export default function IconStates() {
  return (
    <div className="flex w-full flex-wrap gap-x-6 gap-y-4 bg-default font-sans text-body-md text-default">
      {STATES.map((state) => (
        <div className="flex items-center gap-2.5" key={state.label}>
          <state.icon aria-hidden={true} className={state.className} />
          <div className="flex flex-col">
            <span>{state.label}</span>
            <code className="text-body-md text-muted">{state.token}</code>
          </div>
        </div>
      ))}
    </div>
  );
}
