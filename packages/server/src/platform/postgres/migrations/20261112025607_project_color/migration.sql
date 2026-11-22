ALTER TABLE "project" ADD COLUMN "color" text;--> statement-breakpoint
UPDATE "project" SET "color" = (ARRAY['red', 'orange', 'amber', 'green', 'teal', 'blue', 'violet', 'pink'])[(ranked.position - 1) % 8 + 1] FROM (SELECT "id", row_number() OVER (PARTITION BY "organization_id" ORDER BY "created_at", "id") AS position FROM "project") AS ranked WHERE "project"."id" = ranked."id";--> statement-breakpoint
ALTER TABLE "project" ALTER COLUMN "color" SET NOT NULL;
