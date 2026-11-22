import { Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { type Database, releaseProject } from "@openperf/server/postgres";
import {
  findPreviousReleaseProjects,
  listReleaseProjects,
  type ReleaseProjectRow,
} from "@openperf/server/releases";
import { and, eq } from "drizzle-orm";

interface FindForVersionParams {
  projectId: string;
  version: string;
}

@Injectable()
export class ReleaseProjectService {
  constructor(@InjectDrizzle() private readonly database: Database) {}

  async findForVersion(params: FindForVersionParams) {
    const [component] = await this.database
      .select()
      .from(releaseProject)
      .where(
        and(
          eq(releaseProject.projectId, params.projectId),
          eq(releaseProject.version, params.version),
        ),
      )
      .limit(1);

    return component ?? null;
  }

  listForReleases(releaseIds: readonly string[]) {
    return listReleaseProjects({ database: this.database, releaseIds });
  }

  findPrevious(components: readonly ReleaseProjectRow[]) {
    return findPreviousReleaseProjects({ database: this.database, components });
  }
}
