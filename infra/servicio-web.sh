#!/usr/bin/env bash
set -euo pipefail

release=${1:?Indica el directorio con el código del portal}
read -r password
[[ $password =~ ^[0-9a-f]{48}$ ]]
read -r write_token
[[ $write_token =~ ^[0-9a-f]{64}$ ]]
app=/opt/ti3062-06
install -d "$app" /etc/ti3062-06 /var/www/acme
cp -a "$release/portal" "$release/scripts" "$release/package.json" "$release/pnpm-lock.yaml" "$app/"
cd "$app"
npx --yes pnpm@10 install --prod --frozen-lockfile --ignore-scripts

id portal06 >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin portal06
umask 077
cat > /etc/ti3062-06/portal.env <<EOF
PGHOST=10.6.2.10
PGPORT=5432
PGDATABASE=ti3062_06
PGUSER=svc_prestamos06
PGPASSWORD=$password
TI3062_WRITE_TOKEN=$write_token
NODE_ENV=production
EOF
unset password write_token
if [[ -f /etc/ti3062-06/postgresql-ca.crt ]]; then
    printf 'PGSSLROOTCERT=/etc/ti3062-06/postgresql-ca.crt\n' >> /etc/ti3062-06/portal.env
fi
umask 022

cat > /etc/systemd/system/ti3062-06.service <<'EOF'
[Unit]
Description=Portal de prestamos TI3062-06
After=network-online.target
Wants=network-online.target

[Service]
User=portal06
WorkingDirectory=/opt/ti3062-06
EnvironmentFile=/etc/ti3062-06/portal.env
ExecStart=/usr/bin/node /opt/ti3062-06/portal/server.mjs
Restart=on-failure
RestartSec=4s
NoNewPrivileges=yes
PrivateTmp=yes
ProtectSystem=strict
ProtectHome=yes

[Install]
WantedBy=multi-user.target
EOF

if [[ ! -f /etc/nginx/sites-available/ti3062-06 ]]; then
    cat > /etc/nginx/sites-available/ti3062-06 <<'EOF'
server {
    listen 80;
    server_name _;
    location ^~ /.well-known/acme-challenge/ { root /var/www/acme; }
    location / {
        proxy_pass http://127.0.0.1:8061;
        proxy_set_header Host $host;
    }
}
EOF
fi
ln -sfn /etc/nginx/sites-available/ti3062-06 /etc/nginx/sites-enabled/ti3062-06
if [[ -L /etc/nginx/sites-enabled/default ]]; then unlink /etc/nginx/sites-enabled/default; fi
nginx -t
systemctl daemon-reload
systemctl enable ti3062-06.service
systemctl restart ti3062-06.service
systemctl restart nginx
hostname
curl --retry 8 --retry-connrefused --silent --show-error --fail http://127.0.0.1:8061/api/equipos
