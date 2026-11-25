import type { Writer } from "protobufjs";

interface WriteNanosParams {
  nanos: bigint;
  tag: number;
  writer: Writer;
}

export const writeNanos = ({ writer, tag, nanos }: WriteNanosParams) =>
  writer
    .uint32(tag)
    .fixed32(Number(nanos & 0xff_ff_ff_ffn))
    .fixed32(Number(nanos >> 32n));
