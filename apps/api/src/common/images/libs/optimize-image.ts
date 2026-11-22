import { BadRequestException } from "@nestjs/common";
import { Image } from "bun";

import { buildApiError } from "../../http";
import { IMAGE_DIMENSION, IMAGE_MAX_PIXELS } from "../constants";

const invalidImageCodes = new Set([
  "ERR_IMAGE_UNKNOWN_FORMAT",
  "ERR_IMAGE_DECODE_FAILED",
  "ERR_IMAGE_FORMAT_UNSUPPORTED",
  "ERR_IMAGE_TOO_MANY_PIXELS",
]);

export const optimizeImage = async (content: Buffer) => {
  try {
    return await new Image(content, { maxPixels: IMAGE_MAX_PIXELS })
      .resize(IMAGE_DIMENSION, IMAGE_DIMENSION, {
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 85 })
      .buffer();
  } catch (error) {
    if (error instanceof Error && "code" in error && invalidImageCodes.has(String(error.code))) {
      throw new BadRequestException(
        buildApiError("IMAGE_INVALID", "Choose a PNG, JPG or WebP image up to 4096×4096"),
      );
    }

    throw error;
  }
};
