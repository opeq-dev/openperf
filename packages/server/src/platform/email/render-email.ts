import type { ReactElement } from "react";
import { render } from "react-email";

export const renderEmail = (element: ReactElement) => render(element);
