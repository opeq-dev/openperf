import { faker } from "@faker-js/faker/locale/en";

import type { BrowserRouteTemplate } from "./browser-routes";
import type { ServerRouteTemplate } from "./server-routes";

const resources = [
  "users",
  "accounts",
  "invoices",
  "subscriptions",
  "coupons",
  "reviews",
  "wishlists",
  "shipments",
  "addresses",
  "notifications",
  "reports",
  "exports",
  "webhooks",
  "teams",
  "projects",
  "files",
  "messages",
  "events",
  "categories",
  "inventory",
  "tickets",
  "campaigns",
  "payouts",
  "refunds",
];

const resourceServices = [
  "api",
  "catalog",
  "billing",
  "accounts",
  "notifications",
  "inventory",
  "gateway",
];

const externalCalls = [
  { host: "api.sendgrid.com", method: "POST", route: "/v3/mail/send", medianMs: 180 },
  { host: "s3.amazonaws.com", method: "PUT", route: "/uploads/object", medianMs: 140 },
  { host: "api.openai.com", method: "POST", route: "/v1/chat/completions", medianMs: 900 },
  { host: "hooks.slack.com", method: "POST", route: "/services/webhook", medianMs: 120 },
  { host: "api.twilio.com", method: "POST", route: "/2010-04-01/Messages", medianMs: 260 },
  { host: "maps.googleapis.com", method: "GET", route: "/maps/api/geocode/json", medianMs: 150 },
];

const shapes = [
  {
    method: "GET",
    suffix: "",
    verbs: { sql: "SELECT", mongodb: "find" },
    latency: { min: 20, max: 220 },
  },
  {
    method: "GET",
    suffix: "/:id",
    verbs: { sql: "SELECT", mongodb: "findOne" },
    sqlFilter: " WHERE id",
    latency: { min: 8, max: 90 },
  },
  {
    method: "POST",
    suffix: "",
    verbs: { sql: "INSERT", mongodb: "insertOne" },
    latency: { min: 30, max: 280 },
  },
  {
    method: "PATCH",
    suffix: "/:id",
    verbs: { sql: "UPDATE", mongodb: "updateOne" },
    latency: { min: 25, max: 200 },
  },
  {
    method: "DELETE",
    suffix: "/:id",
    verbs: { sql: "DELETE", mongodb: "deleteOne" },
    latency: { min: 15, max: 120 },
  },
];

export const generateResourceRoutes = (): {
  browserRoutes: BrowserRouteTemplate[];
  serverRoutes: ServerRouteTemplate[];
} => {
  const picked = faker.helpers.arrayElements(resources, { min: 6, max: 10 });

  const serverRoutes = picked.flatMap((resource) => {
    const service = faker.helpers.arrayElement(resourceServices);

    const dbSystem = faker.helpers.weightedArrayElement([
      { weight: 6, value: "postgresql" },
      { weight: 2, value: "mysql" },
      { weight: 2, value: "mongodb" },
    ]);

    return faker.helpers
      .arrayElements(shapes, { min: 2, max: 5 })
      .map((shape): ServerRouteTemplate => ({
        method: shape.method,
        route: `/api/${resource}${shape.suffix}`,
        service,
        weight: faker.number.int({ min: 1, max: 8 }),
        medianMs: faker.number.int(shape.latency),
        failureRate: faker.number.float({ min: 0.001, max: 0.03 }),
        incidentSensitive: faker.datatype.boolean(0.15),
        db: [
          dbSystem === "mongodb"
            ? `${shape.verbs.mongodb} ${resource}`
            : `${shape.verbs.sql} public.${resource}${shape.sqlFilter ?? ""}`,
        ],
        dbSystem,
        repeatedQuery:
          dbSystem !== "mongodb" &&
          shape.method === "GET" &&
          shape.suffix === "" &&
          faker.datatype.boolean(0.2)
            ? `SELECT public.${resource}_items`
            : undefined,
        cache:
          shape.method === "GET" && faker.datatype.boolean(0.4)
            ? `GET ${resource}${shape.suffix === "" ? ":list" : ":id"}`
            : undefined,
        external: faker.datatype.boolean(0.12)
          ? faker.helpers.arrayElement(externalCalls)
          : undefined,
      }));
  });

  const browserRoutes = serverRoutes
    .filter((route) => route.method === "GET")
    .map((route): BrowserRouteTemplate => {
      const path = route.route.replace("/api", "");

      return {
        transaction: path,
        path,
        weight: faker.number.int({ min: 2, max: 9 }),
        apiRoute: route.route,
        vitalsBias: faker.number.int({ min: -10, max: 18 }),
      };
    });

  return { serverRoutes, browserRoutes };
};
