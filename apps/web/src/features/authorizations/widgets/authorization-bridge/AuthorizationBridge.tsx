import { Avatar, Standalone } from "@openperf/deft";

import { BrandLogo } from "@/components/brand-logo";

import { useAuthorizationClient } from "../../hooks";

interface AuthorizationBridgeProps {
  clientId: string;
}

export const AuthorizationBridge = ({ clientId }: AuthorizationBridgeProps) => {
  const client = useAuthorizationClient(clientId);

  return (
    <Avatar.Bridge
      from={
        client.brandLogo ? (
          <Avatar.Root shape="square" size="xl" tone="raised">
            <BrandLogo className="size-5" logo={client.brandLogo} />
          </Avatar.Root>
        ) : (
          <Avatar.Root alt="" shape="square" size="xl" src={client.logoUrl} tone="inverse">
            {client.name.charAt(0)}
          </Avatar.Root>
        )
      }
      to={<Standalone.Logo />}
    />
  );
};
