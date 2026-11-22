export class EmailDeliveryError extends Error {
  constructor(
    readonly status: number,
    readonly body: string,
  ) {
    super(`Resend rejected the email: ${status} ${body}`);
    this.name = "EmailDeliveryError";
  }
}
