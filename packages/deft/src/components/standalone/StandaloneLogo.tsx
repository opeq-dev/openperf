import { Avatar } from "../avatar";
import { Logo } from "../logo";

export const StandaloneLogo = () => (
  <Avatar.Root shape="square" size="xl" tone="raised">
    <Logo.Root className="size-5.5" />
  </Avatar.Root>
);
