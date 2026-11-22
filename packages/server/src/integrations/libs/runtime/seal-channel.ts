import type { ConnectedChannel, CredentialVault, SealedChannel } from "../../types";

export const sealChannel = <TCredentials>(
  channel: ConnectedChannel<TCredentials>,
  vault: CredentialVault<TCredentials>,
): SealedChannel => ({ ...channel, credentials: vault.seal(channel.credentials) });
