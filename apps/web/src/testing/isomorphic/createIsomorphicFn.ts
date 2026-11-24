import { clientEnvironment } from "./clientEnvironment";

type Implementation = (...args: never[]) => unknown;

interface Implementations {
  client?: Implementation;
  server?: Implementation;
}

interface IsomorphicFn {
  (...args: never[]): unknown;
  client: (implementation: Implementation) => IsomorphicFn;
  server: (implementation: Implementation) => IsomorphicFn;
}

const createEnvironmentFn = (implementations: Implementations): IsomorphicFn => {
  return Object.assign(
    (...args: never[]) =>
      (clientEnvironment.getStore() ? implementations.client : implementations.server)?.(...args),
    {
      client: (client: Implementation) => createEnvironmentFn({ ...implementations, client }),
      server: (server: Implementation) => createEnvironmentFn({ ...implementations, server }),
    },
  );
};

export const createIsomorphicFn = () => createEnvironmentFn({});
