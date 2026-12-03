CREATE EXTENSION IF NOT EXISTS unaccent;

CREATE TEXT SEARCH CONFIGURATION portugues_sem_acento (COPY = pg_catalog.portuguese);
ALTER TEXT SEARCH CONFIGURATION portugues_sem_acento
    ALTER MAPPING FOR hword, hword_part, word WITH unaccent, portuguese_stem;

CREATE TABLE "ods" (
    "id" SMALLINT NOT NULL,
    "numero" SMALLINT NOT NULL,
    "nome" VARCHAR(120) NOT NULL,

    CONSTRAINT "ods_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "tema" (
    "id" SERIAL NOT NULL,
    "slug" VARCHAR(60) NOT NULL,
    "nome" VARCHAR(80) NOT NULL,
    "descricao" TEXT,

    CONSTRAINT "tema_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "tema_ods" (
    "tema_id" INTEGER NOT NULL,
    "ods_id" SMALLINT NOT NULL,

    CONSTRAINT "tema_ods_pkey" PRIMARY KEY ("tema_id","ods_id")
);

CREATE TABLE "formato" (
    "id" SERIAL NOT NULL,
    "slug" VARCHAR(40) NOT NULL,
    "nome" VARCHAR(60) NOT NULL,

    CONSTRAINT "formato_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "licenca" (
    "id" SERIAL NOT NULL,
    "codigo" VARCHAR(40) NOT NULL,
    "nome" VARCHAR(120) NOT NULL,
    "url" VARCHAR(300),

    CONSTRAINT "licenca_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "recurso" (
    "id" SERIAL NOT NULL,
    "slug" VARCHAR(160) NOT NULL,
    "titulo" VARCHAR(200) NOT NULL,
    "descricao" TEXT NOT NULL,
    "formato_id" INTEGER NOT NULL,
    "licenca_id" INTEGER NOT NULL,
    "idade_minima" SMALLINT NOT NULL,
    "idade_maxima" SMALLINT,
    "link" VARCHAR(500) NOT NULL,
    "busca" tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('portugues_sem_acento'::regconfig, "titulo"), 'A') ||
        setweight(to_tsvector('portugues_sem_acento'::regconfig, "descricao"), 'B')
    ) STORED,
    "criado_em" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "recurso_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "recurso_idade_minima_check" CHECK ("idade_minima" >= 0),
    CONSTRAINT "recurso_faixa_etaria_check" CHECK ("idade_maxima" IS NULL OR "idade_maxima" >= "idade_minima")
);

CREATE TABLE "recurso_tema" (
    "recurso_id" INTEGER NOT NULL,
    "tema_id" INTEGER NOT NULL,

    CONSTRAINT "recurso_tema_pkey" PRIMARY KEY ("recurso_id","tema_id")
);

CREATE UNIQUE INDEX "ods_numero_key" ON "ods"("numero");

CREATE UNIQUE INDEX "tema_slug_key" ON "tema"("slug");

CREATE INDEX "tema_ods_ods_id_idx" ON "tema_ods"("ods_id");

CREATE UNIQUE INDEX "formato_slug_key" ON "formato"("slug");

CREATE UNIQUE INDEX "licenca_codigo_key" ON "licenca"("codigo");

CREATE UNIQUE INDEX "recurso_slug_key" ON "recurso"("slug");

CREATE INDEX "recurso_formato_id_idx" ON "recurso"("formato_id");

CREATE INDEX "recurso_licenca_id_idx" ON "recurso"("licenca_id");

CREATE INDEX "recurso_busca_idx" ON "recurso" USING GIN ("busca");

CREATE INDEX "recurso_tema_tema_id_idx" ON "recurso_tema"("tema_id");

ALTER TABLE "tema_ods" ADD CONSTRAINT "tema_ods_tema_id_fkey" FOREIGN KEY ("tema_id") REFERENCES "tema"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "tema_ods" ADD CONSTRAINT "tema_ods_ods_id_fkey" FOREIGN KEY ("ods_id") REFERENCES "ods"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "recurso" ADD CONSTRAINT "recurso_formato_id_fkey" FOREIGN KEY ("formato_id") REFERENCES "formato"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "recurso" ADD CONSTRAINT "recurso_licenca_id_fkey" FOREIGN KEY ("licenca_id") REFERENCES "licenca"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "recurso_tema" ADD CONSTRAINT "recurso_tema_recurso_id_fkey" FOREIGN KEY ("recurso_id") REFERENCES "recurso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "recurso_tema" ADD CONSTRAINT "recurso_tema_tema_id_fkey" FOREIGN KEY ("tema_id") REFERENCES "tema"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
