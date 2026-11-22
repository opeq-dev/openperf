import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
} from "@nestjs/common";

import type { AuthenticatedRequest } from "../auth";
import { auditRequests } from "./audit-requests";

@Injectable()
export class AuditContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    return auditRequests.run(context.switchToHttp().getRequest<AuthenticatedRequest>(), () => {
      return next.handle();
    });
  }
}
