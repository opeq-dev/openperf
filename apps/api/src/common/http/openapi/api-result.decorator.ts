import { applyDecorators, SerializeOptions } from "@nestjs/common";
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger";
import { z } from "zod";

export const ApiResult = (schema: z.ZodType, status: 200 | 201 = 200) =>
  applyDecorators(
    status === 201
      ? ApiCreatedResponse({ standardSchema: schema })
      : ApiOkResponse({ standardSchema: schema }),
    SerializeOptions({ schema: schema instanceof z.ZodArray ? schema.element : schema }),
  );
