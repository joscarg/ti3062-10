#!/bin/bash
# Cambia el certificado propio de web-10 por uno gratuito de Let's Encrypt para su IP pública,
# para que el navegador no muestre "No seguro". Dura 6 días y se renueva solo.
# Al ejecutarlo se aceptan los términos de uso de Let's Encrypt.
set -euo pipefail
IP=$(ssh -G web-10 | awk '$1=="hostname"{print $2}')

ssh web-10 "cat > certificado-remoto.sh" <<'REMOTO'
set -e
IP=$1
trap 'systemctl start nginx' EXIT   # pase lo que pase, la aplicación vuelve a quedar encendida
echo "== Instalando certbot (puede tardar un par de minutos) =="
snap list certbot >/dev/null 2>&1 || snap install --classic certbot
echo "== Pidiendo el certificado para $IP =="
/snap/bin/certbot certonly --standalone --preferred-profile shortlived --ip-address "$IP" \
  --cert-name incidentes --non-interactive --agree-tos --register-unsafely-without-email \
  --pre-hook "systemctl stop nginx" --post-hook "systemctl start nginx"
# Se guarda el certificado anterior por si hay que volver atrás
[ -f /root/incidentes.crt.propio ] || cp -L /etc/ssl/certs/incidentes.crt /root/incidentes.crt.propio
[ -f /root/incidentes.key.propio ] || cp -L /etc/ssl/private/incidentes.key /root/incidentes.key.propio
ln -sfn /etc/letsencrypt/live/incidentes/fullchain.pem /etc/ssl/certs/incidentes.crt
ln -sfn /etc/letsencrypt/live/incidentes/privkey.pem /etc/ssl/private/incidentes.key
nginx -t -q
systemctl restart nginx
echo "== Certificado instalado =="
/snap/bin/certbot certificates 2>/dev/null | grep -E "Expiry Date"
REMOTO

echo "Pedirá la contraseña sudo de admin10."
if ssh -t web-10 "sudo bash certificado-remoto.sh $IP; r=\$?; rm -f certificado-remoto.sh; exit \$r"; then
  echo; echo "LISTO. Cierra el navegador, ábrelo otra vez y entra por: https://$IP"
else
  echo; echo "NO SE PUDO. Envíame el mensaje que aparece arriba. La aplicación sigue como antes."
fi
