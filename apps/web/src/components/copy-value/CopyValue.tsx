import { Input, type InputProps } from "@openperf/deft";

import { CopyButton } from "./CopyButton";

interface CopyValueProps extends Pick<InputProps, "variant"> {
  label: string;
  value: string;
}

export const CopyValue = ({ label, value, variant }: CopyValueProps) => (
  <Input.Root
    aria-label={label}
    className="w-full"
    extra={<CopyButton value={value} />}
    font="mono"
    readOnly={true}
    title={value}
    value={value}
    variant={variant}
  />
);
