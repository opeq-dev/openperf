interface CountWindowMinutesParams {
  from: string;
  to: string;
}

export const countWindowMinutes = ({ from, to }: CountWindowMinutesParams) =>
  Math.max(1, (Date.parse(to) - Date.parse(from)) / 60_000);
