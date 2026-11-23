import { Controller, Get, Query, Req } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { type OffsetPage, ReadCache } from "@openperf/server/clickhouse";
import {
  type BackendOverview,
  backendOverviewSchema,
  buildComparedScope,
  buildListScope,
  type DomainDetail,
  domainDetailSchema,
  type DomainGroup,
  domainGroupSchema,
  type FrontendOverview,
  frontendOverviewSchema,
  type QueryDetail,
  queryDetailSchema,
  type QueryGroup,
  queryGroupSchema,
  readBackendOverview,
  readDomainDetail,
  readDomainList,
  readFrontendOverview,
  readQueryDetail,
  readQueryList,
  readTransactionDetail,
  readTransactionList,
  type TransactionDetail,
  transactionDetailSchema,
  type TransactionListItem,
  transactionListItemSchema,
} from "@openperf/server/performance";

import { Access, type AuthenticatedRequest } from "../../common/auth";
import { ApiErrors, ApiResult, buildApiError, requireFound } from "../../common/http";
import { offsetPage } from "../../common/schema";
import { RequestScope } from "../organizations";
import {
  type DomainDetailQuery,
  domainDetailQueryDto,
  type DomainListQuery,
  domainListQueryDto,
  type OverviewQuery,
  overviewQueryDto,
  type QueryDetailQuery,
  queryDetailQueryDto,
  type QueryListQuery,
  queryListQueryDto,
  type TransactionDetailQuery,
  transactionDetailQueryDto,
  type TransactionListQuery,
  transactionListQueryDto,
} from "./dto";

@ApiErrors()
@ApiTags("Performance")
@Access("read")
@Controller("api/v1/performance")
export class PerformanceController {
  constructor(
    private readonly cache: ReadCache,
    private readonly scope: RequestScope,
  ) {}

  @Get("backend/overview")
  @ApiOperation({
    summary: "Get backend performance overview",
    description:
      "Returns throughput, latency percentiles, error rate and Apdex trends for backend projects.",
  })
  @ApiResult(backendOverviewSchema)
  async backendOverview(
    @Query({ schema: overviewQueryDto }) query: OverviewQuery,
    @Req() request: AuthenticatedRequest,
  ): Promise<BackendOverview> {
    const projectIds = await this.scope.projectIds(request, query.projectIds);
    return readBackendOverview(buildComparedScope({ cache: this.cache, projectIds, query }));
  }

  @Get("frontend/overview")
  @ApiOperation({
    summary: "Get frontend performance overview",
    description: "Returns Web Vitals and page-load performance metrics for frontend projects.",
  })
  @ApiResult(frontendOverviewSchema)
  async frontendOverview(
    @Query({ schema: overviewQueryDto }) query: OverviewQuery,
    @Req() request: AuthenticatedRequest,
  ): Promise<FrontendOverview> {
    const projectIds = await this.scope.projectIds(request, query.projectIds);
    return readFrontendOverview(buildComparedScope({ cache: this.cache, projectIds, query }));
  }

  @Get("transactions")
  @ApiOperation({
    summary: "List transactions",
    description:
      "Returns a paginated list of transaction groups with throughput, latency and failure metrics.",
  })
  @ApiResult(offsetPage(transactionListItemSchema))
  async transactions(
    @Query({ schema: transactionListQueryDto }) query: TransactionListQuery,
    @Req() request: AuthenticatedRequest,
  ): Promise<OffsetPage<TransactionListItem>> {
    const projectIds = await this.scope.projectIds(request, query.projectIds);
    return readTransactionList({
      ...buildListScope({ cache: this.cache, projectIds, query }),
      query,
    });
  }

  @Get("transaction")
  @ApiOperation({
    summary: "Get transaction details",
    description:
      "Returns latency distributions, time series, span breakdowns and sample traces for one transaction.",
  })
  @ApiResult(transactionDetailSchema)
  async transaction(
    @Query({ schema: transactionDetailQueryDto }) query: TransactionDetailQuery,
    @Req() request: AuthenticatedRequest,
  ): Promise<TransactionDetail> {
    const projectIds = await this.scope.projectIds(request, query.projectIds);
    return requireFound(
      await readTransactionDetail({
        ...buildComparedScope({ cache: this.cache, projectIds, query }),
        query,
      }),
      buildApiError("TRANSACTION_NOT_FOUND", "Transaction not found"),
    );
  }

  @Get("queries")
  @ApiOperation({
    summary: "List database queries",
    description:
      "Returns a paginated list of normalized database queries ranked by duration or call volume.",
  })
  @ApiResult(offsetPage(queryGroupSchema))
  async queries(
    @Query({ schema: queryListQueryDto }) query: QueryListQuery,
    @Req() request: AuthenticatedRequest,
  ): Promise<OffsetPage<QueryGroup>> {
    const projectIds = await this.scope.projectIds(request, query.projectIds);
    return readQueryList({ ...buildListScope({ cache: this.cache, projectIds, query }), query });
  }

  @Get("query")
  @ApiOperation({
    summary: "Get database query details",
    description:
      "Returns latency trends, calling transactions and sample executions for one database query.",
  })
  @ApiResult(queryDetailSchema)
  async query(
    @Query({ schema: queryDetailQueryDto }) query: QueryDetailQuery,
    @Req() request: AuthenticatedRequest,
  ): Promise<QueryDetail> {
    const projectIds = await this.scope.projectIds(request, query.projectIds);
    return requireFound(
      await readQueryDetail({
        ...buildComparedScope({ cache: this.cache, projectIds, query }),
        query,
      }),
      buildApiError("QUERY_NOT_FOUND", "Query not found"),
    );
  }

  @Get("domains")
  @ApiOperation({
    summary: "List outbound HTTP domains",
    description: "Returns a paginated list of external HTTP domains called by your services.",
  })
  @ApiResult(offsetPage(domainGroupSchema))
  async domains(
    @Query({ schema: domainListQueryDto }) query: DomainListQuery,
    @Req() request: AuthenticatedRequest,
  ): Promise<OffsetPage<DomainGroup>> {
    const projectIds = await this.scope.projectIds(request, query.projectIds);
    return readDomainList({ ...buildListScope({ cache: this.cache, projectIds, query }), query });
  }

  @Get("domain")
  @ApiOperation({
    summary: "Get outbound HTTP domain details",
    description: "Returns latency trends, endpoints and error rates for one external HTTP domain.",
  })
  @ApiResult(domainDetailSchema)
  async domain(
    @Query({ schema: domainDetailQueryDto }) query: DomainDetailQuery,
    @Req() request: AuthenticatedRequest,
  ): Promise<DomainDetail> {
    const projectIds = await this.scope.projectIds(request, query.projectIds);
    return requireFound(
      await readDomainDetail({
        ...buildComparedScope({ cache: this.cache, projectIds, query }),
        query,
      }),
      buildApiError("DOMAIN_NOT_FOUND", "Domain not found"),
    );
  }
}
