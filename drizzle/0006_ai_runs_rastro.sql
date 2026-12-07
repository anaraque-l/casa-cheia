ALTER TYPE "public"."ai_run_origem" ADD VALUE 'cadastro';--> statement-breakpoint
ALTER TABLE "ai_runs" ADD COLUMN "hash_entrada" text;--> statement-breakpoint
ALTER TABLE "ai_runs" ADD COLUMN "tokens_entrada" integer;--> statement-breakpoint
ALTER TABLE "ai_runs" ADD COLUMN "tokens_saida" integer;--> statement-breakpoint
ALTER TABLE "ai_runs" ADD CONSTRAINT "ck_ai_runs_tokens" CHECK (coalesce("ai_runs"."tokens_entrada", 0) >= 0 and coalesce("ai_runs"."tokens_saida", 0) >= 0);