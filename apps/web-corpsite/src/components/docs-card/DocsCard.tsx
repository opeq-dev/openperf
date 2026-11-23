import { Card, type CardProps } from "fumadocs-ui/components/card";

import { resolveIcon } from "@/libs/icons";

interface DocsCardProps extends Omit<CardProps, "icon"> {
  icon?: string;
}

export const DocsCard = ({ icon, ...props }: DocsCardProps) => (
  <Card {...props} icon={resolveIcon(icon)} />
);
