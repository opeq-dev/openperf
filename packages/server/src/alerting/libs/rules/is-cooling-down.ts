interface IsCoolingDownParams {
  cooldownMinutes: number;
  lastNotifiedAt: Date | null;
  now: Date;
}

export const isCoolingDown = (params: IsCoolingDownParams) =>
  params.lastNotifiedAt !== null &&
  params.now.getTime() - params.lastNotifiedAt.getTime() < params.cooldownMinutes * 60_000;
