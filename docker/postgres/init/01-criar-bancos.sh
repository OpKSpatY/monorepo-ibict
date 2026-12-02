#!/bin/sh
set -eu

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname postgres \
  -v dev_user="$DEV_DB_USER" -v dev_pass="$DEV_DB_PASSWORD" \
  -v prod_user="$PROD_DB_USER" -v prod_pass="$PROD_DB_PASSWORD" <<'SQL'
CREATE ROLE :"dev_user" LOGIN CREATEDB PASSWORD :'dev_pass';
CREATE ROLE :"prod_user" LOGIN PASSWORD :'prod_pass';

CREATE DATABASE catalogo_desenvolvimento OWNER :"dev_user";
CREATE DATABASE catalogo_producao OWNER :"prod_user";

REVOKE CONNECT ON DATABASE catalogo_desenvolvimento FROM PUBLIC;
REVOKE CONNECT ON DATABASE catalogo_producao FROM PUBLIC;
SQL
