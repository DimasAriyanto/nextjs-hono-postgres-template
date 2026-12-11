CREATE TABLE "module_versions" (
	"module" varchar(100) PRIMARY KEY NOT NULL,
	"version" integer NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
