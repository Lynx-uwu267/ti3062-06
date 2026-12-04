#!/usr/bin/env bash
set -euo pipefail

release=${1:?Indica el directorio con el código del portal}
read -r password
[[ $password =~ ^[0-9a-f]{48}$ ]]

psql_admin() { runuser -u postgres -- psql -Xq -v ON_ERROR_STOP=1 "$@"; }

{
  printf "\\\\set clave '%s'\n" "$password"
  cat <<'SQL'
SELECT 'CREATE ROLE svc_prestamos06 LOGIN'
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'svc_prestamos06')
\gexec
ALTER ROLE svc_prestamos06 PASSWORD :'clave';
SELECT 'CREATE DATABASE ti3062_06'
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'ti3062_06')
\gexec
SQL
} | psql_admin

psql_admin -d ti3062_06 < "$release/portal/db/esquema.sql"
psql_admin -d ti3062_06 < "$release/portal/db/permisos.sql"

base=$(dirname "$(psql_admin -Atc 'show config_file')")
printf "listen_addresses = 'localhost,10.6.2.10'\n" > "$base/conf.d/60-ti3062-06.conf"
hba=$(psql_admin -Atc 'show hba_file')
rule='host ti3062_06 svc_prestamos06 10.6.1.10/32 scram-sha-256'
grep -Fxq "$rule" "$hba" || printf '\n%s\n' "$rule" >> "$hba"
systemctl restart postgresql
hostname
pg_isready -h 10.6.2.10 -d ti3062_06
