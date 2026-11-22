import { Inject, Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { authSchema, type Database } from "@openperf/server/postgres";
import { eq } from "drizzle-orm";

import { ImageStorageService } from "../../common/images";
import { ENVIRONMENT, type Environment } from "../../config";
import { getUserAvatarPrefix, getUserAvatarUrl } from "./libs";

interface ReadAvatarParams {
  userId: string;
  version: string;
}

interface UploadAvatarParams {
  readImage: () => Promise<Buffer>;
  userId: string;
}

@Injectable()
export class UserService {
  constructor(
    @InjectDrizzle() private readonly database: Database,
    private readonly images: ImageStorageService,
    @Inject(ENVIRONMENT) private readonly environment: Environment,
  ) {}

  private async saveImage(userId: string, image: null | string) {
    await this.database
      .update(authSchema.user)
      .set({ image })
      .where(eq(authSchema.user.id, userId));
  }

  async uploadAvatar(params: UploadAvatarParams) {
    const prefix = getUserAvatarPrefix(params.userId);
    const version = await this.images.write({ prefix, readImage: params.readImage });
    const image = getUserAvatarUrl({
      apiOrigin: this.environment.API_ORIGIN,
      userId: params.userId,
      version,
    });

    await this.saveImage(params.userId, image);
    await this.images.deleteAll({ prefix, keep: version });

    return { image };
  }

  async removeAvatar(userId: string) {
    await this.saveImage(userId, null);
    await this.images.deleteAll({ prefix: getUserAvatarPrefix(userId) });

    return { image: null };
  }

  async readAvatar(params: ReadAvatarParams) {
    return this.images.read({
      prefix: getUserAvatarPrefix(params.userId),
      version: params.version,
    });
  }
}
