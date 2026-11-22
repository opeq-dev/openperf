import {
  IconAlertCircleFilled,
  IconAlertTriangleFilled,
  IconCircleCheckFilled,
} from "@tabler/icons-react";

import { Spinner } from "../spinner";

export const ToastIcon = ({ type }: { type?: string }) => {
  if (type === undefined) {
    return (
      <IconCircleCheckFilled aria-hidden={true} className="mt-px size-4 shrink-0 text-success" />
    );
  }

  if (type === "danger") {
    return (
      <IconAlertCircleFilled aria-hidden={true} className="mt-px size-4 shrink-0 text-danger" />
    );
  }

  if (type === "warning") {
    return (
      <IconAlertTriangleFilled aria-hidden={true} className="mt-px size-4 shrink-0 text-warning" />
    );
  }

  if (type === "loading") {
    return <Spinner.Root className="mt-px shrink-0 text-icon" />;
  }

  return null;
};
