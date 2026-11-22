import { Plural, useLingui } from "@lingui/react/macro";
import { Dialog, Dot } from "@openperf/deft";
import { useState } from "react";

import { ProviderCategorySection } from "@/features/integrations/components";
import { ProviderListItem } from "@/features/integrations/widgets";
import type { IntegrationCategory } from "@/features/settings/types";

import { alertProviders } from "../../constants";
import { type DeepLinkConnectPayload } from "../../types";
import { AddAlertChannelButton } from "./AddAlertChannelButton";
import { DeepLinkConnectDialog } from "./DeepLinkConnectDialog";

interface AlertProvidersSectionProps {
  category: IntegrationCategory;
}

export const AlertProvidersSection = ({ category }: AlertProvidersSectionProps) => {
  const { i18n } = useLingui();
  const [deepLink] = useState(() => Dialog.createHandle<DeepLinkConnectPayload>());

  return (
    <ProviderCategorySection
      footer={<DeepLinkConnectDialog handle={deepLink} />}
      title={i18n._(category.title)}
    >
      {alertProviders.map((provider) => (
        <ProviderListItem
          key={provider.id}
          provider={provider}
          renderAction={(connect) => (
            <AddAlertChannelButton
              deepLink={deepLink}
              kind={connect}
              provider={provider.id}
              size="sm"
            />
          )}
          renderStatus={(channels) => {
            const failing = channels.filter((channel) => channel.status === "error").length;

            return (
              <Dot.Root tone={failing > 0 ? "error" : "success"}>
                {failing > 0 ? (
                  <Plural
                    one={`${failing} of # channel failing`}
                    other={`${failing} of # channels failing`}
                    value={channels.length}
                  />
                ) : (
                  <Plural
                    one="# channel connected"
                    other="# channels connected"
                    value={channels.length}
                  />
                )}
              </Dot.Root>
            );
          }}
        />
      ))}
    </ProviderCategorySection>
  );
};
