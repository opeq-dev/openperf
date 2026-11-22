import { BadRequestException } from "@nestjs/common";
import type { FastifyRequest } from "fastify";

import { buildApiError, toHttpException } from "../../http";
import { IMAGE_UPLOAD_SIZE_LIMIT } from "../constants";

export const readUploadedImage = async (request: FastifyRequest) => {
  try {
    const part = await request.file({ limits: { fileSize: IMAGE_UPLOAD_SIZE_LIMIT } });

    if (!part) {
      throw new BadRequestException(
        buildApiError("UPLOAD_IMAGE_REQUIRED", "Choose an image to upload"),
      );
    }

    return await part.toBuffer();
  } catch (error) {
    throw toHttpException(error);
  }
};
