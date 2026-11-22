import { Link } from "react-email";

import { emailColors } from "./constants";

interface EmailLinkProps {
  children: string;
  href: string;
}

export const EmailLink = ({ children, href }: EmailLinkProps) => (
  <Link
    className="text-secondary"
    href={href}
    style={{ color: emailColors.light.secondary, textDecoration: "underline" }}
  >
    {children}
  </Link>
);
