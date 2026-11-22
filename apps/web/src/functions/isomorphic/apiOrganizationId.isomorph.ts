import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

const requestOrganizationIds = new WeakMap<Request, string>();
let clientOrganizationId: null | string = null;

export const apiOrganizationId = {
  read: createIsomorphicFn()
    .server(() => requestOrganizationIds.get(getRequest()) ?? null)
    .client(() => clientOrganizationId),
  write: createIsomorphicFn()
    .server((organizationId: string) => {
      requestOrganizationIds.set(getRequest(), organizationId);
    })
    .client((organizationId: string) => {
      clientOrganizationId = organizationId;
    }),
};
