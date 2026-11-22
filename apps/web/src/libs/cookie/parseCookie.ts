export const parseCookie = (header: string, name: string) => {
  const entry = header.split("; ").find((pair) => pair.startsWith(`${name}=`));
  return entry === undefined ? undefined : decodeURIComponent(entry.slice(name.length + 1));
};
