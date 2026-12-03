ALTER TABLE "recurso" ADD CONSTRAINT "recurso_link_http_check" CHECK ("link" ~ '^https?://');
