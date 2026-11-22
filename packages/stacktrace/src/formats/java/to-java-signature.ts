export const toJavaSignature = (callee: string) => {
  return callee
    .replaceAll(/\/0x[0-9a-f]+/gu, "")
    .replaceAll(/(\$\$[A-Za-z]*CGLIB\$\$)[0-9a-f]+/gu, "$1")
    .replaceAll(/(lambda\$[^$.]+)\$\d+/gu, "$1")
    .replaceAll(
      /(\$\$Lambda|\$Proxy|Generated(?:Method|Constructor|SerializationConstructor)Accessor)\$?\d+/gu,
      "$1",
    );
};
