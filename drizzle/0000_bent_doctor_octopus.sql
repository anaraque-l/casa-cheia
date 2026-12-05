CREATE TYPE "public"."alavanca" AS ENUM('A1', 'A2', 'A3', 'A4', 'A5', 'A6');--> statement-breakpoint
CREATE TYPE "public"."base_alavanca" AS ENUM('confirmado', 'inferido');--> statement-breakpoint
CREATE TYPE "public"."braco" AS ENUM('ligado', 'desligado');--> statement-breakpoint
CREATE TYPE "public"."cumprido" AS ENUM('sim', 'nao', 'sem_resposta');--> statement-breakpoint
CREATE TYPE "public"."escopo_contagem" AS ENUM('dia', 'turno');--> statement-breakpoint
CREATE TYPE "public"."nivel_evidencia" AS ENUM('forte', 'media', 'fraca');--> statement-breakpoint
CREATE TYPE "public"."fonte_texto" AS ENUM('modelo', 'reserva');--> statement-breakpoint
CREATE TYPE "public"."formato_servico" AS ENUM('por_quilo', 'a_la_carte', 'lanchonete_bar');--> statement-breakpoint
CREATE TYPE "public"."nivel_leitura" AS ENUM('basico', 'completo');--> statement-breakpoint
CREATE TYPE "public"."origem_contagem" AS ENUM('grade', 'arquivo', 'sintetico');--> statement-breakpoint
CREATE TYPE "public"."origem_fator" AS ENUM('dono', 'padrao_categoria');--> statement-breakpoint
CREATE TYPE "public"."status_leitura" AS ENUM('positivo', 'negativo', 'inconclusivo');--> statement-breakpoint
CREATE TYPE "public"."unidade" AS ENUM('comanda', 'pessoa');--> statement-breakpoint
CREATE TABLE "contagem_diaria" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"restaurante_id" uuid NOT NULL,
	"data" date NOT NULL,
	"escopo" "escopo_contagem" NOT NULL,
	"turno_id" text,
	"unidade" "unidade" NOT NULL,
	"primeiras_visitas" integer,
	"retornos_cartela" integer,
	"ja_pediam_delivery" integer,
	"recompensas_liberadas" integer,
	"checkins_qr" integer,
	"total_clientes" integer,
	"ticket_medio_dia" numeric(10, 2),
	"beneficio_valia" boolean NOT NULL,
	"atipica" boolean DEFAULT false NOT NULL,
	"origem" "origem_contagem" NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "un_contagem_grao" UNIQUE NULLS NOT DISTINCT("restaurante_id","data","escopo","turno_id"),
	CONSTRAINT "ck_turno" CHECK (("contagem_diaria"."escopo" = 'turno') = ("contagem_diaria"."turno_id" is not null)),
	CONSTRAINT "ck_dia" CHECK (("contagem_diaria"."escopo" = 'dia') = ("contagem_diaria"."total_clientes" is not null)),
	CONSTRAINT "ck_checkin" CHECK (("contagem_diaria"."escopo" = 'turno') = ("contagem_diaria"."primeiras_visitas" is not null)),
	CONSTRAINT "ck_recompensa" CHECK ("contagem_diaria"."escopo" = 'turno' or "contagem_diaria"."recompensas_liberadas" is null),
	CONSTRAINT "ck_nao_negativo" CHECK (coalesce("contagem_diaria"."primeiras_visitas", 0) >= 0
        and coalesce("contagem_diaria"."total_clientes", 0) >= 0
        and coalesce("contagem_diaria"."recompensas_liberadas", 0) >= 0),
	CONSTRAINT "ck_checkin_em_pessoa" CHECK ("contagem_diaria"."escopo" <> 'turno' or "contagem_diaria"."unidade" = 'pessoa')
);
--> statement-breakpoint
CREATE TABLE "leitura" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"restaurante_id" uuid NOT NULL,
	"gerada_em" timestamp with time zone DEFAULT now() NOT NULL,
	"janela_inicio" date NOT NULL,
	"janela_fim" date NOT NULL,
	"nivel" "nivel_leitura" NOT NULL,
	"nivel_evidencia" "nivel_evidencia" NOT NULL,
	"status" "status_leitura" NOT NULL,
	"unidade_canonica" "unidade" DEFAULT 'pessoa' NOT NULL,
	"pares_fechados" integer DEFAULT 0 NOT NULL,
	"pares_faltantes" integer DEFAULT 0 NOT NULL,
	"dias_faltantes" integer DEFAULT 0 NOT NULL,
	"taxa_cumprimento" numeric(5, 4),
	"seed_permutacao" integer,
	"fator_aplicado" numeric(4, 2) NOT NULL,
	"linhas_por_unidade" jsonb NOT NULL,
	"tem_historico_antes" boolean DEFAULT false NOT NULL,
	"numeros" jsonb NOT NULL,
	"dias_usados" integer DEFAULT 0 NOT NULL,
	"versao_motor" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "recomendacao" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"leitura_id" uuid NOT NULL,
	"alavanca" "alavanca" NOT NULL,
	"base" "base_alavanca" NOT NULL,
	"principal" boolean NOT NULL,
	"ordem" integer NOT NULL,
	"motivo_regra" text NOT NULL,
	"frase_abertura" text NOT NULL,
	"fonte_texto" "fonte_texto" NOT NULL,
	"tentativas_trava" integer DEFAULT 0 NOT NULL,
	"modelo" text NOT NULL,
	"o_que" text NOT NULL,
	"quem_faz_quando" text NOT NULL,
	"quanto_custa" text NOT NULL,
	"como_vamos_saber" text NOT NULL,
	"pronto_quando" text NOT NULL,
	"numeros_citados" jsonb NOT NULL,
	"aceita_pelo_dono" boolean DEFAULT false NOT NULL,
	"versao_prompt" text NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ck_principal" CHECK (not ("recomendacao"."principal" and "recomendacao"."base" = 'inferido'))
);
--> statement-breakpoint
CREATE TABLE "restaurante" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nome" text NOT NULL,
	"bairro" text NOT NULL,
	"cozinha" text NOT NULL,
	"formato_servico" "formato_servico",
	"lugares" integer,
	"inicio_comer_fora" date NOT NULL,
	"meses_isencao" integer DEFAULT 3 NOT NULL,
	"dias_beneficio" jsonb NOT NULL,
	"turnos" jsonb NOT NULL,
	"pratos" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"beneficio" jsonb,
	"unidade_contagem" "unidade" NOT NULL,
	"pessoas_por_comanda" numeric(4, 2) NOT NULL,
	"origem_fator" "origem_fator" NOT NULL,
	"ticket_medio" numeric(10, 2),
	"ticket_unidade" "unidade",
	"cmv_padrao" numeric(5, 4),
	"sintetico" boolean DEFAULT true NOT NULL,
	"seed_gerador" integer,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ck_fator" CHECK ("restaurante"."pessoas_por_comanda" > 0 and "restaurante"."pessoas_por_comanda" <= 20),
	CONSTRAINT "ck_cmv" CHECK ("restaurante"."cmv_padrao" is null or ("restaurante"."cmv_padrao" > 0 and "restaurante"."cmv_padrao" < 1)),
	CONSTRAINT "ck_ticket_unidade" CHECK (("restaurante"."ticket_medio" is null) = ("restaurante"."ticket_unidade" is null))
);
--> statement-breakpoint
CREATE TABLE "sorteio_turno" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"restaurante_id" uuid NOT NULL,
	"campanha" text NOT NULL,
	"alavanca" "alavanca" NOT NULL,
	"turno_id" text NOT NULL,
	"par" integer NOT NULL,
	"semana_iso" text NOT NULL,
	"data" date NOT NULL,
	"braco" "braco" NOT NULL,
	"seed" integer NOT NULL,
	"cumprido" "cumprido" DEFAULT 'sem_resposta' NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "uso_api" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ip_hash" text NOT NULL,
	"dia" date NOT NULL,
	"chamadas" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "contagem_diaria" ADD CONSTRAINT "contagem_diaria_restaurante_id_restaurante_id_fk" FOREIGN KEY ("restaurante_id") REFERENCES "public"."restaurante"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leitura" ADD CONSTRAINT "leitura_restaurante_id_restaurante_id_fk" FOREIGN KEY ("restaurante_id") REFERENCES "public"."restaurante"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recomendacao" ADD CONSTRAINT "recomendacao_leitura_id_leitura_id_fk" FOREIGN KEY ("leitura_id") REFERENCES "public"."leitura"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sorteio_turno" ADD CONSTRAINT "sorteio_turno_restaurante_id_restaurante_id_fk" FOREIGN KEY ("restaurante_id") REFERENCES "public"."restaurante"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ix_contagem_busca" ON "contagem_diaria" USING btree ("restaurante_id","data");--> statement-breakpoint
CREATE INDEX "ix_leitura_rest" ON "leitura" USING btree ("restaurante_id","gerada_em");--> statement-breakpoint
CREATE INDEX "ix_rec_leitura" ON "recomendacao" USING btree ("leitura_id","ordem");--> statement-breakpoint
CREATE UNIQUE INDEX "un_sorteio_slot" ON "sorteio_turno" USING btree ("restaurante_id","campanha","turno_id","par","semana_iso");--> statement-breakpoint
CREATE INDEX "ix_sorteio_par" ON "sorteio_turno" USING btree ("restaurante_id","campanha","par");--> statement-breakpoint
CREATE UNIQUE INDEX "un_uso_ip_dia" ON "uso_api" USING btree ("ip_hash","dia");