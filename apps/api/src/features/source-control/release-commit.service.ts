import { Injectable } from "@nestjs/common";
import { Cache } from "@openperf/server/cache";
import { z } from "zod";

import { buildApiError, requireFound } from "../../common/http";
import { IntegrationCodeService, type RepositorySummary } from "../integrations";
import { ReleaseProjectService, ReleaseService } from "../releases";
import { CodeMappingService } from "./code-mapping.service";
import { BRANCH_RANGE_TTL_MS, COMMIT_RANGE_TTL_MS, isCommitSha } from "./libs";
import { codeCommitResponse, type ReleaseCommits, type RepositoryCommits } from "./response";
import { VersionRefService } from "./version-ref.service";

const comparisonSchema = z
  .object({ totalCommits: z.number().int(), commits: z.array(codeCommitResponse) })
  .nullable();

interface CompareParams {
  base: string;
  head: string;
  organizationId: string;
  repository: RepositorySummary;
}

interface ListParams {
  organizationId: string;
  projectId: string;
  releaseId: string;
  userId: null | string;
}

@Injectable()
export class ReleaseCommitService {
  constructor(
    private readonly releases: ReleaseService,
    private readonly releaseProjects: ReleaseProjectService,
    private readonly mappings: CodeMappingService,
    private readonly refs: VersionRefService,
    private readonly code: IntegrationCodeService,
    private readonly cache: Cache,
  ) {}

  private async compare(params: CompareParams): Promise<null | RepositoryCommits> {
    const comparison = await this.cache.remember({
      key: `code:compare:${params.repository.id}:${encodeURIComponent(params.base)}:${encodeURIComponent(params.head)}`,
      schema: comparisonSchema,
      ttlMs:
        isCommitSha(params.base) && isCommitSha(params.head)
          ? COMMIT_RANGE_TTL_MS
          : BRANCH_RANGE_TTL_MS,
      load: () =>
        this.code.run({
          organizationId: params.organizationId,
          integrationId: params.repository.integrationId,
          run: (code, credentials) =>
            code.compareCommits({
              credentials,
              repository: params.repository.name,
              base: params.base,
              head: params.head,
            }),
        }),
    });

    return comparison && { repository: params.repository, ...comparison };
  }

  async list(params: ListParams): Promise<ReleaseCommits> {
    const release = await this.releases.requireOne({ ...params, id: params.releaseId });

    const component = requireFound(
      (await this.releaseProjects.listForReleases([release.id])).find(
        (row) => row.projectId === params.projectId,
      ),
      buildApiError("RELEASE_PROJECT_NOT_FOUND", "The release has no version of this project"),
    );

    const previous = (await this.releaseProjects.findPrevious([component])).get(component.id);

    const [head, base] = await Promise.all([
      this.refs.resolve(component),
      previous ? this.refs.resolve(previous) : null,
    ]);

    const summary = {
      base: previous ? { version: previous.version, ref: base } : null,
      head,
      repositories: [],
    };

    if (!previous) {
      return { ...summary, status: "no_previous" };
    }

    if (!head || !base) {
      return { ...summary, status: "no_ref" };
    }

    const repositories = [
      ...new Map(
        (await this.mappings.findForProject(params.projectId)).map((row) => [
          row.repository.id,
          row.repository,
        ]),
      ).values(),
    ];

    if (repositories.length === 0) {
      return { ...summary, status: "no_repository" };
    }

    const compared = await Promise.all(
      repositories.map((repository) =>
        this.compare({ organizationId: params.organizationId, repository, base, head }),
      ),
    );

    return { ...summary, status: "ok", repositories: compared.filter((item) => item !== null) };
  }
}
