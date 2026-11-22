export const TRACE = {
  duration: 120,
  spans: [
    { name: "Span 1", depth: 0, start: 0, duration: 120, tone: "root" },
    { name: "Span 2", depth: 1, start: 10, duration: 30, tone: "child" },
    { name: "Span 3", depth: 1, start: 40, duration: 70, tone: "child" },
    { name: "Span 4", depth: 2, start: 50, duration: 40, tone: "child" },
  ],
} as const;
