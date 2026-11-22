import { faker } from "@faker-js/faker/locale/en";

import { thirdPartyServices } from "./third-party-services";
import type { RequestTarget } from "./types";

interface GenerateRequestTargetsParams {
  brand: string;
  brandDomain: string;
}

export const generateRequestTargets = ({
  brand,
  brandDomain,
}: GenerateRequestTargetsParams): RequestTarget[] => {
  const cdnDomain = `${brand}${faker.helpers.arrayElement(["-cdn.net", "static.com", "-assets.io"])}`;

  const firstParty: RequestTarget[] = [
    {
      host: `cdn.${cdnDomain}`,
      method: "GET",
      path: "/assets/app.js",
      medianMs: 70,
      failureRate: 0.002,
      weight: 12,
    },
    {
      host: `cdn.${cdnDomain}`,
      method: "GET",
      path: "/assets/vendor.js",
      medianMs: 95,
      failureRate: 0.002,
      weight: 10,
    },
    {
      host: `img.${cdnDomain}`,
      method: "GET",
      path: "/images/hero.webp",
      medianMs: 140,
      failureRate: 0.003,
      weight: 8,
    },
    {
      host: `auth.${brandDomain}`,
      method: "POST",
      path: "/session/refresh",
      medianMs: 110,
      failureRate: 0.01,
      weight: 5,
    },
    {
      host: `events.${brandDomain}`,
      method: "POST",
      path: "/v1/collect",
      medianMs: 50,
      failureRate: 0.005,
      weight: 6,
    },
  ];

  const partners = Array.from({ length: faker.number.int({ min: 1, max: 2 }) }, () =>
    faker.internet.domainName(),
  ).flatMap((domain): RequestTarget[] => [
    {
      host: `widgets.${domain}`,
      method: "GET",
      path: "/embed.js",
      medianMs: faker.number.int({ min: 80, max: 260 }),
      failureRate: faker.number.float({ min: 0.002, max: 0.03 }),
      weight: faker.number.int({ min: 1, max: 4 }),
    },
    {
      host: `api.${domain}`,
      method: "POST",
      path: "/v1/impressions",
      medianMs: faker.number.int({ min: 60, max: 400 }),
      failureRate: faker.number.float({ min: 0.005, max: 0.05 }),
      weight: faker.number.int({ min: 1, max: 3 }),
    },
  ]);

  const thirdParty = faker.helpers
    .arrayElements(thirdPartyServices, { min: 10, max: 16 })
    .flatMap((service) =>
      service.paths.map((path): RequestTarget => ({
        host: service.host,
        method: service.method,
        path,
        medianMs: Math.round(service.medianMs * faker.number.float({ min: 0.7, max: 1.5 })),
        failureRate: service.failureRate,
        weight: service.weight,
      })),
    );

  return [...firstParty, ...partners, ...thirdParty];
};
