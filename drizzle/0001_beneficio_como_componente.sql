ALTER TABLE "acao" ADD COLUMN "beneficio_id" uuid;--> statement-breakpoint
ALTER TABLE "beneficio" ADD COLUMN "recompensa" text;--> statement-breakpoint
ALTER TABLE "acao" ADD CONSTRAINT "acao_beneficio_id_beneficio_id_fk" FOREIGN KEY ("beneficio_id") REFERENCES "public"."beneficio"("id") ON DELETE set null ON UPDATE no action;