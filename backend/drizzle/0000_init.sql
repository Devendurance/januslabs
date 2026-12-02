CREATE TABLE "alerts" (
	"id" serial PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"op_id" text NOT NULL,
	"severity" text DEFAULT 'high' NOT NULL,
	"message" text NOT NULL,
	"acknowledged" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "drill_attacks" (
	"id" serial PRIMARY KEY NOT NULL,
	"run_id" integer NOT NULL,
	"name" text NOT NULL,
	"expected" text NOT NULL,
	"observed" text NOT NULL,
	"tx_hash" text,
	"status" text NOT NULL,
	"block_number" integer
);
--> statement-breakpoint
CREATE TABLE "drill_runs" (
	"id" serial PRIMARY KEY NOT NULL,
	"chain_id" integer NOT NULL,
	"passed" boolean NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"evidence_path" text,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_name" text NOT NULL,
	"op_id" text,
	"block_number" integer NOT NULL,
	"block_hash" text NOT NULL,
	"tx_hash" text NOT NULL,
	"log_index" integer NOT NULL,
	"payload" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "indexer_state" (
	"id" text PRIMARY KEY NOT NULL,
	"last_block" integer NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "operations" (
	"op_id" text PRIMARY KEY NOT NULL,
	"proxy" text NOT NULL,
	"op_type" integer NOT NULL,
	"from_impl" text NOT NULL,
	"from_codehash" text NOT NULL,
	"to_impl" text NOT NULL,
	"to_codehash" text NOT NULL,
	"init_data_hash" text NOT NULL,
	"review_hash" text NOT NULL,
	"nonce" text NOT NULL,
	"expiry" text NOT NULL,
	"eta" text NOT NULL,
	"approved_epoch" text DEFAULT '0' NOT NULL,
	"state" text DEFAULT 'proposed' NOT NULL,
	"review_status" text DEFAULT 'unreviewed' NOT NULL,
	"proposed_block" integer,
	"proposed_tx" text,
	"executed_tx" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reviewed_builds" (
	"id" serial PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"git_commit" text NOT NULL,
	"compiler" text NOT NULL,
	"to_impl" text NOT NULL,
	"codehash" text NOT NULL,
	"review_report_sha256" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification_traces" (
	"id" serial PRIMARY KEY NOT NULL,
	"op_id" text NOT NULL,
	"attempt" text NOT NULL,
	"signature_hash" text,
	"guardian" text,
	"registry_key_hash" text,
	"pinned_key_hash" text,
	"key_registered" boolean,
	"algorithm_id" integer,
	"possession_proven" boolean,
	"pin_match" boolean,
	"verify_result" text NOT NULL,
	"revert_reason" text,
	"tx_hash" text,
	"source" text DEFAULT 'chain' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "drill_attacks" ADD CONSTRAINT "drill_attacks_run_id_drill_runs_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."drill_runs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "alerts_kind_op_idx" ON "alerts" USING btree ("kind","op_id");--> statement-breakpoint
CREATE UNIQUE INDEX "events_tx_log_idx" ON "events" USING btree ("tx_hash","log_index");--> statement-breakpoint
CREATE UNIQUE INDEX "reviewed_builds_impl_code_idx" ON "reviewed_builds" USING btree ("to_impl","codehash");