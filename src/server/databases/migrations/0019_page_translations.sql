ALTER TABLE "pages" ADD COLUMN "translation_group" uuid DEFAULT gen_random_uuid() NOT NULL;--> statement-breakpoint
-- Until now two entries were versions of each other when they shared an address
UPDATE "pages" AS "page" SET "translation_group" = "first"."translation_group"
FROM (SELECT DISTINCT ON ("type", "slug") "type", "slug", "translation_group" FROM "pages" ORDER BY "type", "slug", "locale") AS "first"
WHERE "page"."type" = "first"."type" AND "page"."slug" = "first"."slug";--> statement-breakpoint
-- Home pages are versions of each other too, whatever their address. Only those not paired above
WITH "alone" AS (
	SELECT "id", "locale", "translation_group" FROM "pages" AS "page"
	WHERE "type" = 'page' AND "is_home"
		AND NOT EXISTS (SELECT 1 FROM "pages" AS "other" WHERE "other"."translation_group" = "page"."translation_group" AND "other"."id" <> "page"."id")
)
UPDATE "pages" SET "translation_group" = (SELECT "translation_group" FROM "alone" ORDER BY "locale" DESC LIMIT 1)
WHERE "id" IN (SELECT "id" FROM "alone");--> statement-breakpoint
CREATE UNIQUE INDEX "pages_translation_locale_idx" ON "pages" USING btree ("translation_group","locale");