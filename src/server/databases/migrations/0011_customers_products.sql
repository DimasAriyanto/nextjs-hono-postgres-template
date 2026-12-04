CREATE TYPE "public"."product_type" AS ENUM('product', 'service');--> statement-breakpoint

CREATE TABLE "customers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"email" varchar(255),
	"phone" varchar(30),
	"company" varchar(255),
	"address" text,
	"notes" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by" varchar,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"updated_by" varchar,
	CONSTRAINT "customers_email_unique" UNIQUE("email")
);--> statement-breakpoint

CREATE TABLE "product_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(100) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by" varchar,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"updated_by" varchar,
	CONSTRAINT "product_categories_name_unique" UNIQUE("name")
);--> statement-breakpoint

CREATE TABLE "products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" "product_type" DEFAULT 'product' NOT NULL,
	"sku" varchar(50),
	"name" varchar(255) NOT NULL,
	"description" text,
	"price" numeric(15, 2) DEFAULT 0 NOT NULL,
	"unit" varchar(30),
	"category_id" uuid,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by" varchar,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"updated_by" varchar,
	CONSTRAINT "products_sku_unique" UNIQUE("sku")
);--> statement-breakpoint

ALTER TABLE "products" ADD CONSTRAINT "products_category_id_product_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."product_categories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint

-- Register the new menu permissions on existing databases (the seed only covers fresh ones)
INSERT INTO "permissions" ("name") VALUES ('menu.customer.view'), ('menu.customer.manage'), ('menu.product.view'), ('menu.product.manage') ON CONFLICT ("name") DO NOTHING;
