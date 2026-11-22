import { faker } from "@faker-js/faker/locale/en";

import type { AttributeValue } from "./types";

interface CreateBreadcrumbsParams {
  errorAtMs: number;
  message: string;
  urlPath: string;
}

export const createBreadcrumbs = ({
  errorAtMs,
  message,
  urlPath,
}: CreateBreadcrumbsParams): AttributeValue[] => {
  const steps: {
    category: string;
    data: Record<string, string>;
    level: string;
    message?: string;
  }[] = [
    { category: "navigation", level: "info", data: { from: "/", to: urlPath } },
    {
      category: "ui.click",
      level: "info",
      message: faker.helpers.arrayElement([
        "button#add-to-cart",
        "a.checkout-link",
        "button[type=submit]",
      ]),
      data: {},
    },
    {
      category: "fetch",
      level: "info",
      data: { method: "GET", url: "/api/cart", status_code: "200" },
    },
    {
      category: "fetch",
      level: "error",
      data: { method: "POST", url: "/api/checkout", status_code: "500" },
    },
    { category: "console", level: "error", message, data: {} },
  ];

  return steps.map((step, index) =>
    Object.assign({}, step, {
      timestamp: new Date(
        errorAtMs - (steps.length - index) * 1500 + faker.number.int(500),
      ).toISOString(),
    }),
  );
};
