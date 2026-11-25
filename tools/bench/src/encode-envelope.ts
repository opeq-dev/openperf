import { Writer } from "protobufjs";

import { RESOURCE_ATTRIBUTES, SCOPE } from "./constants";
import { encodeAttribute } from "./encode-attribute";

export const encodeEnvelope = (items: readonly Uint8Array[]) => {
  const resource = RESOURCE_ATTRIBUTES.reduce(
    (writer, [key, value]) => writer.uint32(10).bytes(encodeAttribute(key, value)),
    Writer.create(),
  ).finish();

  const scope = items
    .reduce(
      (writer, item) => writer.uint32(18).bytes(item),
      Writer.create()
        .uint32(10)
        .bytes(
          Writer.create().uint32(10).string(SCOPE.name).uint32(18).string(SCOPE.version).finish(),
        ),
    )
    .finish();

  return Writer.create()
    .uint32(10)
    .bytes(Writer.create().uint32(10).bytes(resource).uint32(18).bytes(scope).finish())
    .finish();
};
