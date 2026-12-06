CREATE TYPE "public"."utilidade" AS ENUM('ajudou', 'em_parte', 'nao_ajudou');--> statement-breakpoint
CREATE TABLE "avaliacao_semana" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"restaurante_id" uuid NOT NULL,
	"semana_iso" text NOT NULL,
	"utilidade" "utilidade" NOT NULL,
	"respondida_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ck_avaliacao_semana_iso" CHECK ("avaliacao_semana"."semana_iso" ~ '^[0-9]{4}-W[0-9]{2}$')
);
--> statement-breakpoint
ALTER TABLE "avaliacao_semana" ADD CONSTRAINT "avaliacao_semana_restaurante_id_restaurante_id_fk" FOREIGN KEY ("restaurante_id") REFERENCES "public"."restaurante"("id") ON DELETE cascade ON UPDATE no action;