CREATE TABLE "calendar_event" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"category" text NOT NULL,
	"regions" jsonb NOT NULL,
	"rule" jsonb NOT NULL,
	"source_url" text NOT NULL,
	"last_verified" text NOT NULL,
	"keywords" jsonb NOT NULL,
	"hidden" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
