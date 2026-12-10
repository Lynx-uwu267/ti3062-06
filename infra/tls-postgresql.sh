#!/usr/bin/env bash
set -euo pipefail
[[ $(hostname -s) == bd-06 ]]
cert=${1:?Entrega el certificado de servidor}
key=${2:?Entrega la llave privada fuera del repositorio}
ca=${3:?Entrega el certificado de la CA}

openssl verify -CAfile "$ca" -purpose sslserver -verify_ip 10.6.2.10 "$cert"
psql_admin() { runuser -u postgres -- psql -XAt -v ON_ERROR_STOP=1 "$@"; }
base=$(dirname "$(psql_admin -c 'show config_file')")
hba=$(psql_admin -c 'show hba_file')
install -o postgres -g postgres -m 0644 "$cert" "$base/ti3062-bd.crt"
install -o postgres -g postgres -m 0600 "$key" "$base/ti3062-bd.key"

temp=$(mktemp -d)
cp -a "$hba" "$temp/pg_hba.conf"
conf="$base/conf.d/70-ti3062-tls.conf"
if [[ -f $conf ]]; then cp -a "$conf" "$temp/prior-tls.conf"; fi
rollback() {
    local status=$?
    if ((status != 0)); then
        cp -a "$temp/pg_hba.conf" "$hba"
        if [[ -f $temp/prior-tls.conf ]]; then
            cp -a "$temp/prior-tls.conf" "$conf"
        else
            rm -f -- "$conf"
        fi
        systemctl restart postgresql || true
    fi
    rm -rf -- "$temp"
}
trap rollback EXIT

cat > "$conf" <<EOF
ssl = on
ssl_min_protocol_version = 'TLSv1.2'
ssl_cert_file = '$base/ti3062-bd.crt'
ssl_key_file = '$base/ti3062-bd.key'
EOF
{
    printf '%s\n' '# Inicio TI3062-06 TLS' \
        'hostssl ti3062_06 svc_prestamos06 10.6.1.10/32 scram-sha-256' \
        'host all svc_prestamos06 0.0.0.0/0 reject' \
        'host all svc_prestamos06 ::/0 reject' \
        'local all svc_prestamos06 reject' \
        '# Fin TI3062-06 TLS'
    sed -e '/^# Inicio TI3062-06 TLS$/,/^# Fin TI3062-06 TLS$/d' \
        -e '/^host ti3062_06 svc_prestamos06 10\.6\.1\.10\/32 scram-sha-256$/d' "$temp/pg_hba.conf"
} > "$hba"
test "$(psql_admin -c 'SELECT count(*) FROM pg_hba_file_rules WHERE error IS NOT NULL')" = 0
systemctl restart postgresql
hostname
psql_admin -c 'SHOW ssl'
psql_admin -F ' | ' -c "SELECT type, database, user_name, address, auth_method FROM pg_hba_file_rules WHERE 'svc_prestamos06' = ANY(user_name) ORDER BY line_number"
