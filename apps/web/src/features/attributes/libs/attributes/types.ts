import { type Label } from "@/libs/i18n";

export interface AttributeContext {
  id: string;
  items: AttributeContextItem[];
  preview: AttributeContextPreview;
  title: Label;
}

export interface AttributeContextItemOptions {
  copy?: boolean;
  traceLink?: boolean;
}

export interface AttributeContextPreview {
  avatar?: string;
  brand?: string;
  email?: string;
  family?: string;
  kind?: AttributePreviewKind;
  text: string;
}

export type AttributeGetter = (key: string) => string | undefined;

export type AttributePreviewKind = "browser" | "device" | "os" | "runtime" | "user";

export interface AttributeSource {
  attributes: Record<string, string>;
  spanId?: null | string;
  traceId?: null | string;
}

export interface AttributeTreeNode {
  children: AttributeTreeNode[];
  key: string;
  label: string;
  value?: string;
}

export type ContextItemInput = [
  id: string,
  label: string,
  value: null | string | undefined,
  options?: AttributeContextItemOptions,
];

interface AttributeContextItem extends AttributeContextItemOptions {
  id: string;
  label: Label;
  value: string;
}
