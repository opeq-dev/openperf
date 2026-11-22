import { Controller, Get, Query, Req } from "@nestjs/common";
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
@Access("read")
@Controller("api/v1/performance")
export class PerformanceController {
  constructor(
    private readonly cache: ReadCache,
    private readonly scope: RequestScope,
  ) {}

  @Get("backend/overview")
  @ApiResult(backendOverviewSchema)
  async backendOverview(
    @Query({ schema: overviewQueryDto }) query: OverviewQuery,
    @Req() request: AuthenticatedRequest,
  ): Promise<BackendOverview> {
    const projectIds = await this.scope.projectIds(request, query.projectIds);
    return readBackendOverview(buildComparedScope({ cache: this.cache, projectIds, query }));
  }

  @Get("frontend/overview")
  @ApiResult(frontendOverviewSchema)
  async frontendOverview(
    @Query({ schema: overviewQueryDto }) query: OverviewQuery,
    @Req() request: AuthenticatedRequest,
  ): Promise<FrontendOverview> {
    const projectIds = await this.scope.projectIds(request, query.projectIds);
    return readFrontendOverview(buildComparedScope({ cache: this.cache, projectIds, query }));
  }

  @Get("transactions")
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
  @ApiResult(offsetPage(queryGroupSchema))
  async queries(
    @Query({ schema: queryListQueryDto }) query: QueryListQuery,
    @Req() request: AuthenticatedRequest,
  ): Promise<OffsetPage<QueryGroup>> {
    const projectIds = await this.scope.projectIds(request, query.projectIds);
    return readQueryList({ ...buildListScope({ cache: this.cache, projectIds, query }), query });
  }

  @Get("query")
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
  @ApiResult(offsetPage(domainGroupSchema))
  async domains(
    @Query({ schema: domainListQueryDto }) query: DomainListQuery,
    @Req() request: AuthenticatedRequest,
  ): Promise<OffsetPage<DomainGroup>> {
    const projectIds = await this.scope.projectIds(request, query.projectIds);
    return readDomainList({ ...buildListScope({ cache: this.cache, projectIds, query }), query });
  }

  @Get("domain")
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
