interface RequestAppParams {
  baseUrl: string;
  path: string;
  traceparent: string;
}

export const requestApp = async ({ baseUrl, path, traceparent }: RequestAppParams) => {
  const response = await fetch(`${baseUrl}${path}`, { headers: { traceparent } });
  await fetch(`${baseUrl}/flush`, { method: "POST" });

  return response;
};
