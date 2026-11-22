import type { ApiResult } from "../../types";

export const listApiProblems = ({ dropped, endpoints, limited }: ApiResult): string[] => {
  const failed = endpoints.reduce((total, endpoint) => total + endpoint.failed, 0);

  return [
    ...(failed > 0 ? [`${failed} requests failed`] : []),
    ...(limited > 0 ? [`${limited} requests limited`] : []),
    ...(dropped > 0 ? [`${dropped} iterations dropped by k6`] : []),
  ];
};
