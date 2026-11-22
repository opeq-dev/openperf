import { z } from "zod";

export const organizationLogoResponse = z
  .object({ logo: z.string().nullable() })
  .meta({ id: "OrganizationLogo" });
