import type { Attributes, Breadcrumb, BreadcrumbRecord, Primitive, User } from "../../types";
import { compactAttributes, toUserAttributes } from "../attributes";
import { MAX_BREADCRUMBS } from "./constants";

export class Scope {
  private breadcrumbs: BreadcrumbRecord[] = [];
  private tags: Attributes = {};
  private user: null | User = null;
  private userAttributes: Attributes = {};

  addBreadcrumb({ category, data = {}, level = "info", message }: Breadcrumb): void {
    this.breadcrumbs = [
      ...this.breadcrumbs,
      {
        category,
        data: compactAttributes(data),
        level,
        ...(message === undefined ? {} : { message }),
        timestamp: new Date().toISOString(),
      },
    ].slice(-MAX_BREADCRUMBS);
  }

  clone(): Scope {
    const scope = new Scope();
    scope.breadcrumbs = this.breadcrumbs;
    scope.tags = this.tags;
    scope.user = this.user;
    scope.userAttributes = this.userAttributes;
    return scope;
  }

  getAttributes(): Attributes {
    return { ...this.tags, ...this.userAttributes };
  }

  getBreadcrumbs(): BreadcrumbRecord[] {
    return this.breadcrumbs;
  }

  getUser(): null | User {
    return this.user;
  }

  setTag(key: string, value: Primitive): void {
    this.tags = { ...this.tags, [key]: value };
  }

  setUser(user: null | User): void {
    this.user = user;
    this.userAttributes = user ? toUserAttributes(user) : {};
  }
}
