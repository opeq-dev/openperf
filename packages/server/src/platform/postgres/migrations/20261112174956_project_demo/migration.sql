ALTER TABLE "project" ADD COLUMN "demo" text;--> statement-breakpoint
CREATE UNIQUE INDEX "project_organization_demo_unique" ON "project" ("organization_id") WHERE "demo" IS NOT NULL;