import { createCodeUsageGeneratorRegistry } from "fumadocs-openapi/requests/generators";
import { registerDefault } from "fumadocs-openapi/requests/generators/all";
import { createOpenAPIPage } from "fumadocs-openapi/ui";

const tokenCodeSamples = Array.from(
  registerDefault(createCodeUsageGeneratorRegistry()).map(),
  ([id, { generate, label, lang }]) => ({
    id,
    label,
    lang,
    source: (...[data, context]: Parameters<typeof generate>) => {
      return generate(
        { ...data, header: { ...data.header, Authorization: { value: "Bearer <token>" } } },
        context,
      );
    },
  }),
);

export const OpenApiPage = createOpenAPIPage({
  generateCodeSamples: ({ operation }) => {
    return operation.security?.some((requirement) => "bearer" in requirement)
      ? tokenCodeSamples
      : [];
  },
  playground: { enabled: false },
});
