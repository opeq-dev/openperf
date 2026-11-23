import { IconCode, IconDeviceDesktop, IconWorld } from "@tabler/icons-react";
import { createElement } from "react";

import {
  type AttributeContextPreview,
  type AttributePreviewKind,
  type BrandIcon,
  browserIcons,
  findBrandIcon,
  getDeviceTypeIcon,
  manufacturerIcons,
  osIcons,
  runtimeIcons,
} from "../libs";
import { UserAvatar } from "./UserAvatar";

interface AttributeGroupPreviewProps {
  preview: AttributeContextPreview;
}

const previewIcons: Partial<
  Record<AttributePreviewKind, (preview: AttributeContextPreview) => BrandIcon>
> = {
  browser: (preview) => findBrandIcon(preview.brand, browserIcons) ?? IconWorld,
  os: (preview) => findBrandIcon(preview.brand, osIcons) ?? IconDeviceDesktop,
  runtime: (preview) => findBrandIcon(preview.brand, runtimeIcons) ?? IconCode,
  device: (preview) =>
    findBrandIcon(preview.brand, manufacturerIcons) ?? getDeviceTypeIcon(preview.family),
};

export const AttributeGroupPreview = ({ preview }: AttributeGroupPreviewProps) => {
  const icon = preview.kind ? previewIcons[preview.kind]?.(preview) : null;

  return (
    <>
      {preview.kind === "user" && (
        <UserAvatar avatar={preview.avatar} email={preview.email} name={preview.text} size="xs" />
      )}
      {icon && createElement(icon, { className: "size-3.5 shrink-0 text-icon" })}
      <span className="min-w-0 truncate">{preview.text}</span>
    </>
  );
};
