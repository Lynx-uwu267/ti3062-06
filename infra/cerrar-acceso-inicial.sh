#!/usr/bin/env bash
set -euo pipefail

[[ ${SUDO_USER:-} == admin06 ]]
host=$(hostname -s)
[[ $host == web-06 || $host == bd-06 ]]
config=/etc/ssh/sshd_config.d/00-ti3062-06.conf
backup=$(mktemp)
cp "$config" "$backup"
trap 'rm -f "$backup"' EXIT

sed -E '/^(AllowTcpForwarding|PermitOpen) /d; s/^AllowGroups .*/AllowGroups administracion06 desarrollo06 auditoria06/' "$backup" > "$config"
if [[ $host == web-06 ]]; then
    printf '%s\n' 'AllowTcpForwarding local' 'PermitOpen 10.6.2.10:22' >> "$config"
else
    printf '%s\n' 'AllowTcpForwarding no' >> "$config"
fi
if ! sshd -t || ! systemctl reload ssh; then
    cp "$backup" "$config"
    systemctl reload ssh
    exit 1
fi

usermod --shell /usr/sbin/nologin ubuntu
hostname
sshd -T -C user=admin06,host="$host",addr=10.6.1.10 |
    grep -E '^(allowgroups|allowtcpforwarding|permitopen|authenticationmethods) '
stat -c '%a %U %G %n' /srv/ti3062-06/*
getent passwd ubuntu | cut -d: -f1,7
