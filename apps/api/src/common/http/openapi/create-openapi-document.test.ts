import "reflect-metadata";
import { All, Controller, Get, Post, Version, VersioningType } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { FastifyAdapter } from "@nestjs/platform-fastify";
import { ApiOperation } from "@nestjs/swagger";
import { describe, expect, it } from "vite-plus/test";
import { z } from "zod";

import { AllowApiToken } from "../../auth/access/allow-api-token.decorator";
import { Public } from "../../auth/access/public.decorator";
import { ApiResult } from "./api-result.decorator";
import { createOpenApiDocument } from "./create-openapi-document";

const zebraSchema = z.object({ id: z.string() }).meta({ id: "Zebra" });
const alphaSchema = z.object({ id: z.string() }).meta({ id: "Alpha" });

@AllowApiToken(true)
@Controller("items")
class ItemController {
  @Get("z-list")
  @ApiResult(zebraSchema)
  list() {
    return null;
  }

  @AllowApiToken(false)
  @Post("a-cookie-only")
  @ApiResult(alphaSchema)
  createCookieOnly() {
    return null;
  }

  @Public(true)
  @Get("public")
  readPublic() {
    return null;
  }

  @Get("custom")
  @ApiOperation({ operationId: "customItemLookup" })
  findCustom() {
    return null;
  }

  @AllowApiToken(false)
  @Get(["alias-one", "alias-two"])
  readAliases() {
    return null;
  }

  @All("any-method")
  handleAll() {
    return null;
  }

  @Version("2")
  @Public(true)
  @Get("versioned")
  readVersioned() {
    return null;
  }
}

const testModule = { module: ItemController, controllers: [ItemController] };

describe("createOpenApiDocument", () => {
  it("should derive per-route security and sort paths and schemas", async () => {
    const app = await NestFactory.create(testModule, new FastifyAdapter(), {
      logger: false,
    });

    try {
      const document = createOpenApiDocument(app);

      expect(Object.keys(document.paths)).toEqual([
        "/items/a-cookie-only",
        "/items/alias-one",
        "/items/alias-two",
        "/items/any-method",
        "/items/custom",
        "/items/public",
        "/items/versioned",
        "/items/z-list",
      ]);
      expect(Object.keys(document.components?.schemas ?? {})).toEqual(["Alpha", "Zebra"]);

      expect(document.paths["/items/z-list"]?.get?.security).toEqual([
        { bearer: [] },
        { cookie: [] },
      ]);
      expect(document.paths["/items/a-cookie-only"]?.post?.security).toEqual([{ cookie: [] }]);
      expect(document.paths["/items/public"]?.get?.security).toEqual([]);
      expect(document.paths["/items/custom"]?.get).toMatchObject({
        operationId: "customItemLookup",
        security: [{ bearer: [] }, { cookie: [] }],
      });
      expect(document.paths["/items/alias-one"]?.get?.security).toEqual([{ cookie: [] }]);
      expect(document.paths["/items/alias-two"]?.get?.security).toEqual([{ cookie: [] }]);
      expect(document.paths["/items/any-method"]?.get?.security).toEqual([
        { bearer: [] },
        { cookie: [] },
      ]);
      expect(document.paths["/items/any-method"]?.delete?.security).toEqual([
        { bearer: [] },
        { cookie: [] },
      ]);
    } finally {
      await app.close();
    }
  });

  it("should preserve security with a global prefix and URI versioning", async () => {
    const app = await NestFactory.create(testModule, new FastifyAdapter(), {
      logger: false,
    });
    app.setGlobalPrefix("internal");
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: "1" });

    try {
      const document = createOpenApiDocument(app);

      expect(document.paths["/internal/v1/items/z-list"]?.get?.security).toEqual([
        { bearer: [] },
        { cookie: [] },
      ]);
      expect(document.paths["/internal/v2/items/versioned"]?.get?.security).toEqual([]);
    } finally {
      await app.close();
    }
  });
});
