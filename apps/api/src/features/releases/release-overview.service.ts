import { Inject, Injectable } from "@nestjs/common";
import type { TelemetryContext } from "@openperf/server/clickhouse";
import {
  compareReleaseProjects,
  getReleaseKey,
  readReleaseAdoption,
  toReleaseCounts,
} from "@openperf/server/releases";
import { sift } from "radashi";

import { TELEMETRY_CONTEXT } from "../../common/stores";
import type { ReleasesQuery } from "./dto";
import { toAdoption, toRelease, toReleaseProject } from "./libs";
import { ReleaseProjectService } from "./release-project.service";
import { ReleaseService } from "./release.service";
import type { Release, ReleaseDetail } from "./response";
import type { ReleaseAccess, ReleaseRow } from "./types";

interface ListParams {
  organizationId: string;
  query: ReleasesQuery;
}

interface LoadDescriberParams {
  environment?: readonly string[] | undefined;
  rows: readonly ReleaseRow[];
}

@Injectable()
export class ReleaseOverviewService {
  constructor(
    private readonly releases: ReleaseService,
    private readonly releaseProjects: ReleaseProjectService,
    @Inject(TELEMETRY_CONTEXT) private readonly telemetry: TelemetryContext,
  ) {}

  private async loadDescriber(params: LoadDescriberParams) {
    const components = await this.releaseProjects.listForReleases(params.rows.map((row) => row.id));

    const previous = await this.releaseProjects.findPrevious(components);

    const [comparisons, adoption] = await Promise.all([
      compareReleaseProjects({
        context: this.telemetry,
        components,
        previous,
        environment: params.environment,
      }),
      readReleaseAdoption({
        context: this.telemetry,
        refs: components,
        environment: params.environment,
      }),
    ]);

    return (row: ReleaseRow): Release => {
      const projects = comparisons
        .filter((item) => item.component.releaseId === row.id)
        .map((item) => {
          const current = toReleaseCounts(item.current);
          const before = item.previous ? toReleaseCounts(item.previous) : null;
          const points = adoption.get(getReleaseKey(item.component)) ?? [];

          return {
            current,
            before,
            points,
            project: toReleaseProject({
              row: item.component,
              previousVersion: item.prior?.version ?? null,
              metrics: item.current.metrics,
              current,
              previous: before,
              adoption: toAdoption(points),
            }),
          };
        });

      return toRelease({
        row,
        projects: projects.map((item) => item.project),
        current: projects.map((item) => item.current),
        previous: sift(projects.map((item) => item.before)),
        adoption: toAdoption(projects.flatMap((item) => item.points)),
      });
    };
  }

  async list(params: ListParams) {
    const page = await this.releases.list(params);

    const describe = await this.loadDescriber({
      rows: page.rows,
      environment: params.query.environment,
    });

    return { data: page.rows.map((row) => describe(row)), total: page.total };
  }

  async describeOne(row: ReleaseRow): Promise<ReleaseDetail> {
    const [describe, previousRelease] = await Promise.all([
      this.loadDescriber({ rows: [row] }),
      this.releases.findPrevious(row),
    ]);

    return { ...describe(row), previousRelease };
  }

  async findOne(params: ReleaseAccess) {
    return this.describeOne(await this.releases.requireOne(params));
  }
}
