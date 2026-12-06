CREATE TYPE "public"."ai_run_agente" AS ENUM('escritor', 'juiz');--> statement-breakpoint
CREATE TYPE "public"."ai_run_origem" AS ENUM('pre_calculo', 'avaliacao');--> statement-breakpoint
CREATE TYPE "public"."ai_run_status" AS ENUM('sucesso', 'fallback', 'erro');--> statement-breakpoint
CREATE TABLE "ai_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agente" "ai_run_agente" NOT NULL,
	"modelo" text,
	"versao_prompt" text NOT NULL,
	"latencia_ms" integer NOT NULL,
	"status" "ai_run_status" NOT NULL,
	"origem" "ai_run_origem" NOT NULL,
	"restaurante_id" uuid,
	"semana_iso" text,
	"chamadas" integer NOT NULL,
	"nota_media" numeric(3, 1),
	"detalhe" text,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ck_ai_runs_latencia" CHECK ("ai_runs"."latencia_ms" >= 0),
	CONSTRAINT "ck_ai_runs_chamadas" CHECK ("ai_runs"."chamadas" between 0 and 3),
	CONSTRAINT "ck_ai_runs_semana_iso" CHECK ("ai_runs"."semana_iso" is null or "ai_runs"."semana_iso" ~ '^[0-9]{4}-W[0-9]{2}$'),
	CONSTRAINT "ck_ai_runs_detalhe" CHECK ("ai_runs"."detalhe" is null or length("ai_runs"."detalhe") <= 500)
);
--> statement-breakpoint
ALTER TABLE "ai_runs" ADD CONSTRAINT "ai_runs_restaurante_id_restaurante_id_fk" FOREIGN KEY ("restaurante_id") REFERENCES "public"."restaurante"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ix_ai_runs_criado_em" ON "ai_runs" USING btree ("criado_em");