interface GetMuteUntilParams {
  minutes: number;
  now?: number;
}

export const getMuteUntil = ({ minutes, now = Date.now() }: GetMuteUntilParams) =>
  new Date(now + minutes * 60_000).toISOString();
