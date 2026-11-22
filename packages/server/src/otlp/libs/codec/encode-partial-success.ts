import { Writer } from "protobufjs";

interface EncodePartialSuccessParams {
  errorMessage: string;
  rejected: number;
}

export const encodePartialSuccess = ({
  rejected,
  errorMessage,
}: EncodePartialSuccessParams): Uint8Array<ArrayBuffer> =>
  new Uint8Array(
    Writer.create()
      .uint32(10)
      .fork()
      .uint32(8)
      .int64(rejected)
      .uint32(18)
      .string(errorMessage)
      .ldelim()
      .finish(),
  );
