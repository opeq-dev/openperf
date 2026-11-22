export const requireCreated = <T>(value: T | undefined, name: string) => {
  if (value === undefined) {
    throw new Error(`${name} was not created`);
  }

  return value;
};
