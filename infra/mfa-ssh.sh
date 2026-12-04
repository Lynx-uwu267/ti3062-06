#!/usr/bin/env bash
set -euo pipefail

[[ $(hostname -s) == web-06 || $(hostname -s) == bd-06 ]]
id admin06 >/dev/null
if [[ ! -s /home/admin06/.google_authenticator ]]; then
    runuser -u admin06 -- google-authenticator -t -d -f -q -r 3 -R 30 -w 3 -Q NONE -s /home/admin06/.google_authenticator
fi
chmod 0600 /home/admin06/.google_authenticator
if ! grep -Fq 'pam_google_authenticator.so' /etc/pam.d/sshd; then
    sed -i 's/^@include common-auth$/auth required pam_google_authenticator.so/' /etc/pam.d/sshd
fi
if ! grep -Fq '# TI3062-06 MFA' /etc/ssh/sshd_config; then
    cat >> /etc/ssh/sshd_config <<'EOF'

# TI3062-06 MFA
Match Group administracion06
    KbdInteractiveAuthentication yes
    AuthenticationMethods publickey,keyboard-interactive:pam
EOF
fi
sshd -t
systemctl reload ssh
hostname
sshd -T -C user=admin06,host=web-06,addr=10.6.1.10 | grep -E '^(authenticationmethods|kbdinteractiveauthentication) '
