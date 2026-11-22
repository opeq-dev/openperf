import { Injectable } from "@nestjs/common";

import { type AuthenticatedRequest, getActor } from "../../common/auth";
import { OrganizationService } from "./organization.service";

@Injectable()
export class RequestScope {
  constructor(private readonly organizations: OrganizationService) {}

  async projectIds(request: AuthenticatedRequest, requested?: readonly string[]) {
    return this.organizations.resolveProjectIds({
      organizationId: getActor(request).organizationId,
      ...(requested?.length ? { requestedProjectIds: [...requested] } : {}),
    });
  }
}
