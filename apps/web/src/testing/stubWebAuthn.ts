import { onTestFinished, vi } from "bun:test";

export const stubWebAuthn = () => {
  const bytes = new Uint8Array([1]).buffer;
  const credential = {
    id: "pk1",
    rawId: bytes,
    type: "public-key",
    authenticatorAttachment: "platform",
    response: {
      attestationObject: bytes,
      authenticatorData: bytes,
      clientDataJSON: bytes,
      signature: bytes,
      userHandle: null,
    },
    getClientExtensionResults: () => ({}),
  };
  const credentials = {
    create: vi.fn<CredentialsContainer["create"]>(() => Promise.resolve(credential)),
    get: vi.fn<CredentialsContainer["get"]>(() => Promise.resolve(credential)),
  };
  const globals = { PublicKeyCredential: class {} };

  Object.assign(globalThis, globals);
  Object.defineProperty(navigator, "credentials", { configurable: true, value: credentials });
  onTestFinished(() => {
    Object.keys(globals).forEach((key) => Reflect.deleteProperty(globalThis, key));
    Reflect.deleteProperty(navigator, "credentials");
  });

  return credentials;
};
