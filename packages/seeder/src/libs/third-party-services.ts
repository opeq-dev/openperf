import type { ThirdPartyTemplate } from "./types";

const applyDefaults = (
  defaults: Omit<ThirdPartyTemplate, "host" | "paths">,
  entries: readonly (Partial<ThirdPartyTemplate> & Pick<ThirdPartyTemplate, "host" | "paths">)[],
) => entries.map((entry): ThirdPartyTemplate => ({ ...defaults, ...entry }));

export const thirdPartyServices: readonly ThirdPartyTemplate[] = [
  ...applyDefaults({ method: "POST", medianMs: 55, failureRate: 0.005, weight: 5 }, [
    { host: "www.google-analytics.com", paths: ["/g/collect"], medianMs: 45, weight: 10 },
    { host: "stats.g.doubleclick.net", paths: ["/g/collect"], failureRate: 0.01 },
    { host: "api.segment.io", paths: ["/v1/t", "/v1/p", "/v1/i"], weight: 7 },
    { host: "api-js.mixpanel.com", paths: ["/track", "/engage"], medianMs: 70 },
    { host: "api2.amplitude.com", paths: ["/2/httpapi"], medianMs: 65 },
    { host: "us.i.posthog.com", paths: ["/e/", "/decide/"] },
    { host: "plausible.io", paths: ["/api/event"], medianMs: 45, weight: 3 },
    { host: "o450123.ingest.sentry.io", paths: ["/api/1/envelope/"], medianMs: 90, weight: 6 },
    { host: "browser-intake-datadoghq.com", paths: ["/api/v2/rum", "/api/v2/logs"] },
    { host: "events.launchdarkly.com", paths: ["/events/bulk"], weight: 3 },
  ]),
  ...applyDefaults({ method: "GET", medianMs: 95, failureRate: 0.004, weight: 4 }, [
    { host: "www.googletagmanager.com", paths: ["/gtm.js", "/gtag/js"], medianMs: 80, weight: 8 },
    { host: "widget.intercom.io", paths: ["/widget/app"], medianMs: 140 },
    { host: "js.stripe.com", paths: ["/v3/"], medianMs: 120, failureRate: 0.002 },
    { host: "clientstream.launchdarkly.com", paths: ["/eval/sdk"] },
    { host: "connect.facebook.net", paths: ["/en_US/fbevents.js"], medianMs: 90 },
    { host: "static.hotjar.com", paths: ["/c/hotjar.js"], weight: 3 },
    { host: "cdn.jsdelivr.net", paths: ["/npm/swiper@11", "/npm/dayjs@1"], medianMs: 75 },
    { host: "js.hs-scripts.com", paths: ["/4412391.js"], weight: 3 },
    { host: "www.youtube.com", paths: ["/iframe_api"], medianMs: 160, weight: 2 },
  ]),
  ...applyDefaults({ method: "GET", medianMs: 130, failureRate: 0.004, weight: 4 }, [
    {
      host: "res.cloudinary.com",
      paths: ["/demo/image/upload/w_640", "/demo/image/upload/q_auto"],
      medianMs: 150,
      weight: 6,
    },
    {
      host: "api.mapbox.com",
      paths: ["/styles/v1/mapbox/streets-v12", "/geocoding/v5/mapbox.places"],
      medianMs: 180,
      failureRate: 0.008,
      weight: 3,
    },
    { host: "cdn.contentful.com", paths: ["/spaces/entries", "/spaces/assets"] },
    { host: "fonts.googleapis.com", paths: ["/css2"], medianMs: 60, failureRate: 0.001, weight: 7 },
    {
      host: "fonts.gstatic.com",
      paths: ["/s/inter/v13", "/s/roboto/v30"],
      medianMs: 70,
      failureRate: 0.001,
      weight: 7,
    },
    { host: "cdn.shopify.com", paths: ["/s/files/1/products"], medianMs: 110, weight: 3 },
  ]),
  ...applyDefaults({ method: "POST", medianMs: 200, failureRate: 0.01, weight: 3 }, [
    { host: "api-iam.intercom.io", paths: ["/messenger/web/ping"], medianMs: 110, weight: 4 },
    { host: "api.stripe.com", paths: ["/v1/payment_intents", "/v1/tokens"], medianMs: 320 },
    { host: "m.stripe.network", paths: ["/6"], medianMs: 40, failureRate: 0.003 },
    { host: "latency-dsn.algolia.net", paths: ["/1/indexes/*/queries"], medianMs: 85, weight: 5 },
    { host: "www.google.com", paths: ["/recaptcha/api2/reload"], weight: 2 },
    { host: "acme.us.auth0.com", paths: ["/oauth/token", "/userinfo"], medianMs: 240 },
  ]),
];
