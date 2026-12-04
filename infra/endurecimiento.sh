#!/usr/bin/env bash
set -euo pipefail

keys=${1:?Indica el directorio con las llaves públicas}
host=$(hostname -s)
[[ $host == web-06 || $host == bd-06 ]]
read -r admin_cidr
[[ $admin_cidr =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}/32$ ]]

users=(admin06 dev06 audit06)
groups=(administracion06 desarrollo06 auditoria06)
for i in "${!users[@]}"; do
    user=${users[i]}
    group=${groups[i]}
    grep -Eq '^ssh-ed25519 [A-Za-z0-9+/=]+' "$keys/$user.pub"
    getent group "$group" >/dev/null || groupadd "$group"
    id "$user" >/dev/null 2>&1 || useradd -m -s /bin/bash -g "$group" "$user"
    install -d -o "$user" -g "$group" -m 0700 "/home/$user/.ssh"
    install -o "$user" -g "$group" -m 0600 "$keys/$user.pub" "/home/$user/.ssh/authorized_keys"
    install -d -o root -g "$group" -m 2770 "/srv/ti3062-06/$group"
done

cat > /etc/sudoers.d/90-ti3062-admin06 <<'EOF'
%administracion06 ALL=(ALL:ALL) NOPASSWD: ALL
EOF
if [[ $host == web-06 ]]; then unit=ti3062-06.service; else unit=postgresql.service; fi
printf '%%desarrollo06 ALL=(root) NOPASSWD: /usr/bin/systemctl is-active %s\n' "$unit" > /etc/sudoers.d/90-ti3062-dev06
cat > /etc/sudoers.d/90-ti3062-audit06 <<'EOF'
%auditoria06 ALL=(root) NOPASSWD: /usr/bin/journalctl --no-pager -u ssh.service, /usr/sbin/ausearch -k ti3062_sudo -i
EOF
chmod 0440 /etc/sudoers.d/90-ti3062-*
visudo -c

cat > /etc/audit/rules.d/60-ti3062-06.rules <<'EOF'
-w /usr/bin/sudo -p x -k ti3062_sudo
-w /etc/passwd -p wa -k ti3062_identidad
-w /etc/sudoers -p wa -k ti3062_privilegios
-w /etc/sudoers.d/ -p wa -k ti3062_privilegios
-w /etc/ssh/sshd_config -p wa -k ti3062_ssh
-w /etc/ssh/sshd_config.d/ -p wa -k ti3062_ssh
-w /etc/pam.d/sshd -p wa -k ti3062_ssh
EOF
systemctl enable --now auditd
augenrules --load

ufw default deny incoming
ufw default allow outgoing
if [[ $host == web-06 ]]; then
    ufw allow 80/tcp
    ufw allow 443/tcp
    ufw allow from "$admin_cidr" to any port 22 proto tcp
else
    ufw allow from 10.6.1.10 to any port 22 proto tcp
    ufw allow from 10.6.1.10 to any port 5432 proto tcp
fi
ufw --force enable

cat > /etc/ssh/sshd_config.d/00-ti3062-06.conf <<'EOF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitEmptyPasswords no
PubkeyAuthentication yes
AuthenticationMethods publickey
AllowAgentForwarding no
X11Forwarding no
MaxAuthTries 3
MaxSessions 2
ClientAliveInterval 300
ClientAliveCountMax 2
AllowGroups administracion06 desarrollo06 auditoria06 ubuntu
EOF
sshd -t
systemctl reload ssh
hostname
ufw status
auditctl -l
