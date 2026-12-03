DROP INDEX "recurso_busca_idx";
ALTER TABLE "recurso" DROP COLUMN "busca";

ALTER TABLE "recurso" ALTER COLUMN "titulo" TYPE VARCHAR(200) COLLATE "pt-BR-x-icu";

ALTER TABLE "recurso" ADD COLUMN "busca" tsvector GENERATED ALWAYS AS (
    setweight(to_tsvector('portugues_sem_acento'::regconfig, "titulo"), 'A') ||
    setweight(to_tsvector('portugues_sem_acento'::regconfig, "descricao"), 'B')
) STORED;
CREATE INDEX "recurso_busca_idx" ON "recurso" USING GIN ("busca");
CREATE INDEX "recurso_titulo_id_idx" ON "recurso" ("titulo", "id");
