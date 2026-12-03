ALTER TABLE "recurso" ADD COLUMN "idioma" VARCHAR(10) NOT NULL DEFAULT 'pt-BR';

ALTER TABLE "recurso" ADD CONSTRAINT "recurso_idioma_check" CHECK ("idioma" ~ '^[a-z]{2,3}(-[A-Z]{2})?$');
