interface GetApiTokenExpiresAtParams {
  days: number;
  now: number;
}

export const getApiTokenExpiresAt = ({ days, now }: GetApiTokenExpiresAtParams) =>
  new Date(now + days * 86_400_000);
