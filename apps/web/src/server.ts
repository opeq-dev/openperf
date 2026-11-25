import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import handler, { createServerEntry } from "@tanstack/react-start/server-entry";

import { readPublicEnv } from "@/functions/isomorphic";

const { apiOrigin } = readPublicEnv();

const bundledClient = typeof Bun === "undefined" ? undefined : join(dirname(Bun.main), "client");

const CLIENT_DIR =
  bundledClient && existsSync(bundledClient)
    ? bundledClient
    : fileURLToPath(new URL("../client", import.meta.url));

const MIME_TYPES: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
};

const serveStatic = async (request: Request): Promise<null | Response> => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return null;
  }

  const url = new URL(request.url);
  let pathname: string;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return null;
  }

  const filePath = resolve(join(CLIENT_DIR, pathname));

  if (!filePath.startsWith(CLIENT_DIR + sep) || extname(filePath) === "") {
    return null;
  }

  let body: ArrayBuffer;
  try {
    body = await Bun.file(filePath).arrayBuffer();
  } catch {
    return null;
  }

  return new Response(request.method === "HEAD" ? null : body, {
    headers: {
      "content-type": MIME_TYPES[extname(filePath)] ?? "application/octet-stream",
      "content-length": String(body.byteLength),
      "cache-control": url.pathname.startsWith("/assets/")
        ? "public, max-age=31536000, immutable"
        : "public, max-age=60",
    },
  });
};

const buildContentSecurityPolicy = (nonce: string) => {
  if (import.meta.env.DEV) {
    return "frame-ancestors 'none'";
  }

  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}'`,
    "style-src 'self' 'unsafe-inline' https:",
    "img-src 'self' data: blob: https:",
    `connect-src 'self' ${apiOrigin}`,
    "font-src 'self' https: data:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
};

const routeRequest = async (request: Request, nonce: string) => {
  if (new URL(request.url).pathname === "/health/live") {
    return Response.json({ status: "ok" });
  }

  if (!import.meta.env.DEV) {
    const staticResponse = await serveStatic(request);

    if (staticResponse) {
      return staticResponse;
    }
  }

  return handler.fetch(request, { context: { nonce } });
};

export default createServerEntry({
  async fetch(request) {
    const nonce = randomBytes(16).toString("base64");
    const response = await routeRequest(request, nonce);

    response.headers.set("content-security-policy", buildContentSecurityPolicy(nonce));
    response.headers.set("x-frame-options", "DENY");
    response.headers.set("x-content-type-options", "nosniff");
    response.headers.set("referrer-policy", "strict-origin-when-cross-origin");
    response.headers.set(
      "permissions-policy",
      "camera=(), geolocation=(), microphone=(), payment=(), usb=()",
    );

    if (!import.meta.env.DEV) {
      response.headers.set("strict-transport-security", "max-age=31536000");
    }

    return response;
  },
});
