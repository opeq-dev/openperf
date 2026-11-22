import type { QueryField } from "../fields";

export const testFields: readonly QueryField[] = [
  { kind: "text", name: "message", label: "Message", placeholder: "Search messages…" },
  {
    kind: "multi",
    name: "projectIds",
    label: "Project",
    loading: false,
    options: [
      { value: "p1", label: "Web App" },
      { value: "p2", label: "Api" },
    ],
  },
  {
    kind: "multi",
    name: "level",
    label: "Level",
    loading: false,
    options: [
      { value: "error", label: "Error" },
      { value: "warning", label: "Warning" },
      { value: "info", label: "Info" },
    ],
  },
  {
    kind: "multi",
    name: "release",
    label: "Release",
    custom: true,
    loading: false,
    options: [{ value: "1.0.0", label: "1.0.0" }],
  },
];
