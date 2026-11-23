import { ICONS } from "./constants";

export const resolveIcon = (name?: string) => {
  const Icon = name ? ICONS[name] : undefined;

  return Icon && <Icon />;
};
