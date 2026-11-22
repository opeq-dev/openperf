import { oauthClientQueryOptions } from "./oauthClientQueryOptions";
import { oauthPreloginClientQueryOptions } from "./oauthPreloginClientQueryOptions";

export const authorizationClientQueryOptions = (clientId: string, signedIn: boolean) =>
  signedIn ? oauthClientQueryOptions(clientId) : oauthPreloginClientQueryOptions(clientId);
