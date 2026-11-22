type Env<K extends string> = Partial<Record<K, string | undefined>>;

const isComplete = <K extends string>(env: Env<K>, keys: readonly K[]): env is Record<K, string> =>
  keys.every((key) => env[key] !== undefined);

export const pickAllOrNone = <K extends string>(env: Env<K>, keys: readonly K[]) => {
  if (isComplete(env, keys)) {
    return env;
  }

  if (keys.some((key) => env[key] !== undefined)) {
    throw new Error(`${new Intl.ListFormat("en").format(keys)} must be set together`);
  }

  return null;
};
