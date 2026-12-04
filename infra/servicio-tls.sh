#!/usr/bin/env bash
set -euo pipefail

[[ $(hostname -s) == web-06 ]]
ip=${1:?Indica la IPv4 pública vigente de web-06}
[[ $ip =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}$ ]]
certbot=/opt/ti3062-certbot/bin/certbot
test -d /var/www/acme
"$certbot" certonly --non-interactive --agree-tos --register-unsafely-without-email \
    --required-profile shortlived --webroot --webroot-path /var/www/acme --ip-address "$ip"

cat > /etc/nginx/sites-available/ti3062-06 <<EOF
server {
    listen 80;
    server_name _;
    location ^~ /.well-known/acme-challenge/ { root /var/www/acme; }
    location / { return 308 https://$ip\$request_uri; }
}

server {
    listen 443 ssl;
    server_name $ip;
    ssl_certificate /etc/letsencrypt/live/$ip/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$ip/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    location / {
        proxy_pass http://127.0.0.1:8061;
        proxy_set_header Host \$host;
        proxy_set_header X-Forwarded-Proto https;
    }
}
EOF
nginx -t
systemctl reload nginx

cat > /etc/systemd/system/ti3062-certbot.service <<'EOF'
[Unit]
Description=Renovación TLS del portal TI3062-06

[Service]
Type=oneshot
ExecStart=/opt/ti3062-certbot/bin/certbot renew --quiet --deploy-hook "/usr/bin/systemctl reload nginx"
EOF
cat > /etc/systemd/system/ti3062-certbot.timer <<'EOF'
[Unit]
Description=Comprobar la renovación TLS de la IPv4 pública

[Timer]
OnCalendar=*-*-* 02,14:35:00 UTC
Persistent=true

[Install]
WantedBy=timers.target
EOF
systemctl daemon-reload
systemctl enable --now ti3062-certbot.timer
hostname
openssl x509 -in "/etc/letsencrypt/live/$ip/fullchain.pem" -noout -issuer -dates -ext subjectAltName
