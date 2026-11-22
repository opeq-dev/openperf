const startCommand = /^\/start(?:@\w+)?\s+([\w-]{16,64})$/u;

export const parseTelegramStartCommand = (text: string | undefined) =>
  startCommand.exec(text?.trim() ?? "")?.[1] ?? null;
