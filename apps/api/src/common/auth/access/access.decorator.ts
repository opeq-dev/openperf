import { Reflector } from "@nestjs/core";

import type { RouteAccess } from "../types";

export const Access = Reflector.createDecorator<RouteAccess>();
