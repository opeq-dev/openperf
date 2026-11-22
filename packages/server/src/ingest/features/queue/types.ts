export interface QueueRedis {
  send(command: string, args: readonly string[]): Promise<unknown>;
}
