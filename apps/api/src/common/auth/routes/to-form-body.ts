export const toFormBody = (body: unknown) =>
  new URLSearchParams(
    Object.entries(body ?? {}).flatMap(([key, value]: [string, unknown]) =>
      (Array.isArray(value) ? value : [value]).map((item): [string, string] => [key, String(item)]),
    ),
  ).toString();
