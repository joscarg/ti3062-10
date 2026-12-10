#!/bin/bash
# Paso 2: volumen cifrado con LUKS en bd-10, respaldo diario con cron y prueba de restauración.
set -euo pipefail

# bd-10 no tiene Internet: si le falta la herramienta de cifrado, se descarga en web-10 y se copia
if ! ssh bd-10 "test -x /usr/sbin/cryptsetup"; then
  echo "== Instalando cryptsetup en bd-10 =="
  ssh web-10 "cd /tmp && apt-get download -q cryptsetup-bin >/dev/null"
  ssh web-10 "cat /tmp/cryptsetup-bin_*.deb" | ssh bd-10 "cat > /tmp/cryptsetup.deb && sudo dpkg -i /tmp/cryptsetup.deb >/dev/null"
fi

if ssh bd-10 "mountpoint -q /respaldos"; then
  echo "El volumen cifrado ya está montado; solo se renueva el respaldo."
else
  DISCO=$(ssh bd-10 "lsblk -dpno NAME,SIZE,TYPE | awk '\$2==\"5G\" && \$3==\"disk\"{print \$1}'")
  if [ "$(echo "$DISCO" | wc -w | tr -d ' ')" != "1" ]; then echo "No encontré un único disco de 5 GB. Envíame este mensaje."; exit 1; fi
  if [ -n "$(ssh bd-10 "lsblk -no FSTYPE $DISCO")" ]; then echo "El disco $DISCO no está vacío. Envíame este mensaje."; exit 1; fi

  echo "Crea la frase de cifrado del disco (12 caracteres o más). Anótala: sin ella no hay recuperación manual."
  read -r -s -p "Frase:    " F1; echo
  read -r -s -p "Repítela: " F2; echo
  if [ "$F1" != "$F2" ] || [ "${#F1}" -lt 12 ]; then echo "No coinciden o es muy corta. Ejecuta de nuevo."; exit 1; fi

  echo "== Cifrando $DISCO =="
  printf '%s' "$F1" | ssh bd-10 "sudo cryptsetup -q --type luks2 --key-file - luksFormat $DISCO"
  ssh bd-10 "sudo sh -c 'umask 077; head -c 64 /dev/urandom > /root/luks-respaldos.key'"
  printf '%s' "$F1" | ssh bd-10 "sudo cryptsetup -q --key-file - luksAddKey $DISCO /root/luks-respaldos.key"
  unset F1 F2

  ssh bd-10 "sudo bash -s -- $DISCO" <<'REMOTO'
set -e
UUID=$(cryptsetup luksUUID "$1")
cryptsetup open --key-file /root/luks-respaldos.key "$1" respaldos
mkfs.ext4 -q /dev/mapper/respaldos
mkdir -p /respaldos
grep -q '^respaldos ' /etc/crypttab || echo "respaldos UUID=$UUID /root/luks-respaldos.key luks,nofail" >> /etc/crypttab
grep -q ' /respaldos ' /etc/fstab || echo "/dev/mapper/respaldos /respaldos ext4 defaults,nofail 0 2" >> /etc/fstab
mount /respaldos
chmod 700 /respaldos
systemctl daemon-reload
REMOTO
fi

echo "== Respaldo diario y restauración de prueba =="
ssh bd-10 "sudo bash -s" <<'REMOTO'
set -e
cat > /usr/local/sbin/respaldo-ti3062.sh <<'FIN'
#!/bin/sh
# Respaldo de la base ti3062_10 en el volumen cifrado. Conserva 7 días.
set -e
umask 077
mountpoint -q /respaldos
mariadb-dump --single-transaction ti3062_10 > "/respaldos/ti3062_10_$(date +%F_%H%M%S).sql"
find /respaldos -name 'ti3062_10_*.sql' -mtime +7 -delete
FIN
chmod 700 /usr/local/sbin/respaldo-ti3062.sh
( crontab -l 2>/dev/null | grep -v respaldo-ti3062 || true
  echo '0 2 * * * /usr/local/sbin/respaldo-ti3062.sh'
  echo '@reboot sleep 120 && /usr/local/sbin/respaldo-ti3062.sh' ) | crontab -
/usr/local/sbin/respaldo-ti3062.sh
ULTIMO=$(ls -1t /respaldos/ti3062_10_*.sql | head -1)
mariadb -e "DROP DATABASE IF EXISTS prueba_restauracion; CREATE DATABASE prueba_restauracion;"
mariadb prueba_restauracion < "$ULTIMO"
echo "Respaldo: $ULTIMO"
mariadb -e "SELECT (SELECT COUNT(*) FROM ti3062_10.incidentes) AS incidentes_originales, (SELECT COUNT(*) FROM prueba_restauracion.incidentes) AS incidentes_restaurados;"
mariadb -e "DROP DATABASE prueba_restauracion;"
REMOTO
echo; echo "PASO 2 TERMINADO"
