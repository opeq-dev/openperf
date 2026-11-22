import { Inject, Injectable } from "@nestjs/common";
import { Cache } from "@openperf/server/cache";
import type { TelemetryContext } from "@openperf/server/clickhouse";
import {
  type ErrorGroupFacts,
  type ErrorGroupTriage,
  readErrorFacts,
} from "@openperf/server/errors";
import { readErrorFrames } from "@openperf/server/otlp";
import { ATTR_SERVICE_VERSION, ATTR_VCS_REF_HEAD_REVISION } from "@openperf/shared/attributes";

import { TELEMETRY_CONTEXT } from "../../common/stores";
import { IntegrationCodeService } from "../integrations";
import { ReleaseProjectService } from "../releases";
import { CodeMappingService } from "./code-mapping.service";
import {
  isGitRef,
  MISSING_SUSPECT_COMMIT_TTL_MS,
  resolveCodePath,
  SUSPECT_COMMIT_TTL_MS,
  SUSPECT_FRAME_LIMIT,
} from "./libs";
import { type SuspectCommit, suspectCommitResponse } from "./response";
import { VersionRefService } from "./version-ref.service";

interface BlameFrameParams {
  line: number;
  mapping: ProjectMapping;
  organizationId: string;
  path: string;
  ref: null | string;
}
interface FindParams {
  group: ErrorGroupTriage;
  organizationId: string;
}

interface LoadParams extends FindParams {
  facts: ErrorGroupFacts;
  mappings: ProjectMapping[];
}

type ProjectMapping = Awaited<ReturnType<CodeMappingService["findForProject"]>>[number];

@Injectable()
export class SuspectCommitService {
  constructor(
    @Inject(TELEMETRY_CONTEXT) private readonly telemetry: TelemetryContext,
    private readonly releaseProjects: ReleaseProjectService,
    private readonly mappings: CodeMappingService,
    private readonly refs: VersionRefService,
    private readonly code: IntegrationCodeService,
    private readonly cache: Cache,
  ) {}

  private async resolveRef(group: ErrorGroupTriage, attributes: Record<string, string>) {
    const version = attributes[ATTR_SERVICE_VERSION];

    const component = version
      ? await this.releaseProjects.findForVersion({ projectId: group.projectId, version })
      : null;

    const ref = [component?.ref, attributes[ATTR_VCS_REF_HEAD_REVISION]].find(
      (candidate) => candidate && isGitRef(candidate),
    );

    return (
      ref ??
      (version ? await this.refs.resolve({ projectId: group.projectId, version, ref: null }) : null)
    );
  }

  private async blameFrame(params: BlameFrameParams): Promise<null | SuspectCommit> {
    const repository = params.mapping.repository;
    const ref = params.ref ?? repository.defaultBranch;

    const ranges = await this.code.run({
      organizationId: params.organizationId,
      integrationId: repository.integrationId,
      run: (code, credentials) =>
        code.blameFile({ credentials, repository: repository.name, ref, path: params.path }),
    });

    const commit = ranges?.find(
      (range) => range.startingLine <= params.line && params.line <= range.endingLine,
    )?.commit;

    if (!commit) {
      return null;
    }

    return {
      commit,
      repository,
      path: params.path,
      line: params.line,
      fileUrl: this.code.buildFileUrl(repository.provider, {
        repositoryUrl: repository.url,
        ref,
        path: params.path,
        line: params.line,
      }),
    };
  }

  private async load(params: LoadParams): Promise<null | SuspectCommit> {
    const facts = params.facts;

    if (!facts.sample?.stack) {
      return null;
    }

    const ref = await this.resolveRef(params.group, facts.sample.resourceAttributes);

    const frames = readErrorFrames(facts.sample)
      .filter((frame) => frame.inApp)
      .flatMap((frame) => {
        const resolved = resolveCodePath({
          mappings: params.mappings.map((row) => ({ ...row.mapping, row })),
          file: frame.file,
        });

        return resolved && frame.line !== null
          ? [{ mapping: resolved.mapping.row, path: resolved.path, line: frame.line }]
          : [];
      })
      .slice(0, SUSPECT_FRAME_LIMIT);

    const suspects = await Promise.all(
      frames.map((frame) =>
        this.blameFrame({ ...frame, organizationId: params.organizationId, ref }),
      ),
    );

    const firstSeenAt = Date.parse(params.group.firstSeenAt);

    return (
      suspects
        .flatMap((suspect) => {
          const committedAt = suspect?.commit.committedAt;

          return suspect && committedAt && Date.parse(committedAt) <= firstSeenAt
            ? [{ suspect, committedAt: Date.parse(committedAt) }]
            : [];
        })
        .toSorted((left, right) => right.committedAt - left.committedAt)[0]?.suspect ?? null
    );
  }

  async find(params: FindParams) {
    const mappings = await this.mappings.findForProject(params.group.projectId);

    if (mappings.length === 0) {
      return null;
    }

    const facts = await readErrorFacts({
      context: this.telemetry,
      projectId: params.group.projectId,
      fingerprint: params.group.fingerprint,
    });

    if (!facts.sample) {
      return null;
    }

    const revision = [
      ...mappings.map((row) => `${row.mapping.id}:${row.mapping.updatedAt.getTime()}`),
      `${facts.sample.id}:${facts.sample.timestamp}`,
    ].join(",");

    return this.cache.remember({
      key: `code:suspect:${params.group.id}:${Bun.hash(revision).toString(36)}`,
      schema: suspectCommitResponse.nullable(),
      ttlMs: SUSPECT_COMMIT_TTL_MS,
      missingTtlMs: MISSING_SUSPECT_COMMIT_TTL_MS,
      load: () => this.load({ ...params, mappings, facts }),
    });
  }
}
