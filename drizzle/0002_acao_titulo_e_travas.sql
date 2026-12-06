ALTER TABLE "acao" ADD COLUMN "titulo" text;--> statement-breakpoint
ALTER TABLE "acao" ADD COLUMN "diagnostico" text;--> statement-breakpoint
ALTER TABLE "acao" ADD COLUMN "modelo" text;--> statement-breakpoint
ALTER TABLE "acao" ADD CONSTRAINT "ck_autonomia_beneficio" CHECK ("acao"."beneficio_proposto" is null or "acao"."autonomia" = 'dono_decide');--> statement-breakpoint
ALTER TABLE "acao" ADD CONSTRAINT "ck_modelo_da_fonte" CHECK (("acao"."fonte_texto" = 'modelo') = ("acao"."modelo" is not null));