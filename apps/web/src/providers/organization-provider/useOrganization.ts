import { useContext } from "react";

import { OrganizationContext } from "./OrganizationContext";

export const useOrganization = () => {
  const value = useContext(OrganizationContext);

  if (!value) {
    throw new Error("OrganizationProvider is missing");
  }

  return value;
};
