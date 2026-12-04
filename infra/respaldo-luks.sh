#!/usr/bin/env bash
set -euo pipefail

[[ $(hostname -s) == bd-06 ]]
volume=${1:?Indica el ID del EBS de respaldos}
[[ $volume =~ ^vol-[0-9a-f]+$ ]]
read -r key
[[ $key =~ ^[0-9a-f]{64}$ ]]
device=$(readlink -f "/dev/disk/by-id/nvme-Amazon_Elastic_Block_Store_${volume/-/}")
[[ -b $device && $(lsblk -dn -o TYPE "$device") == disk ]]
name=respaldos06

if ! cryptsetup isLuks "$device"; then
    [[ -z $(wipefs -n "$device") && $(lsblk -nr -o NAME "$device" | wc -l) -eq 1 ]]
    printf '%s' "$key" | cryptsetup luksFormat --batch-mode --type luks2 --key-file - "$device"
fi
if [[ ! -b /dev/mapper/$name ]]; then printf '%s' "$key" | cryptsetup open --key-file - "$device" "$name"; fi
unset key
if ! blkid -s TYPE /dev/mapper/$name >/dev/null; then mkfs.ext4 -q -L respaldos06 /dev/mapper/$name; fi
install -d -m 0755 /respaldos
mountpoint -q /respaldos || mount -o nodev,nosuid,noexec /dev/mapper/$name /respaldos
install -d -o postgres -g postgres -m 0700 /respaldos/postgresql

cat > /usr/local/sbin/respaldo-ti3062-06 <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
umask 077
mountpoint -q /respaldos
dir=/respaldos/postgresql
temp=$(mktemp "$dir/.ti3062_06.XXXXXXXX")
trap 'rm -f -- "$temp"' EXIT
pg_dump --format=custom --dbname=ti3062_06 --file="$temp"
pg_restore --list "$temp" >/dev/null
mv -f -- "$temp" "$dir/ti3062_06-$(date -u +%F).dump"
EOF
chmod 0755 /usr/local/sbin/respaldo-ti3062-06
printf '15 3 * * * postgres /usr/local/sbin/respaldo-ti3062-06\n' > /etc/cron.d/ti3062-06
chmod 0644 /etc/cron.d/ti3062-06
systemctl enable --now cron
hostname
findmnt /respaldos
systemctl is-active cron
