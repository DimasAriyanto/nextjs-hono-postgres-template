ALTER TABLE "content_collections" ADD COLUMN "translation_group" uuid DEFAULT gen_random_uuid() NOT NULL;--> statement-breakpoint
-- Albums, and download collections, that share an address are the languages of one
UPDATE "content_collections" AS c SET "translation_group" = first."translation_group"
FROM (SELECT DISTINCT ON ("kind", "slug") "kind", "slug", "translation_group" FROM "content_collections" ORDER BY "kind", "slug", "locale") AS first
WHERE c."kind" = first."kind" AND c."slug" = first."slug";--> statement-breakpoint
CREATE UNIQUE INDEX "content_collections_translation_locale_idx" ON "content_collections" USING btree ("translation_group","locale");