#!/bin/bash
# Instala la base de datos (bd-10) y la aplicación (web-10).
# Se ejecuta en el computador de administración, usando los atajos de ~/.ssh/config.
# No contiene contraseñas: la de la base de datos se genera al azar y nunca se muestra.
set -euo pipefail
cd "$(dirname "$0")"

IP_WEB=$(ssh -G web-10 | awk '$1=="hostname"{print $2}')

echo "Crea la contraseña con la que entrarás a la aplicación (usuario: operador10)."
echo "Mínimo 10 caracteres. Mientras escribes no se ve nada."
read -r -s -p "Contraseña: " CLAVE_APP; echo
read -r -s -p "Repítela:   " CLAVE_APP2; echo
if [ "$CLAVE_APP" != "$CLAVE_APP2" ] || [ "${#CLAVE_APP}" -lt 10 ]; then
  echo "No coinciden o tiene menos de 10 caracteres. Vuelve a ejecutar el instalador."
  exit 1
fi

echo; echo "== 1/4  Base de datos en bd-10 =="
ssh bd-10 "sudo tee /etc/mysql/mariadb.conf.d/99-ti3062.cnf >/dev/null" < mariadb-ti3062.cnf
ssh bd-10 "sudo mkdir -p /etc/systemd/system/mariadb.service.d && printf '[Unit]\nWants=network-online.target\nAfter=network-online.target\n' | sudo tee /etc/systemd/system/mariadb.service.d/red.conf >/dev/null && sudo systemctl daemon-reload && sudo systemctl restart mariadb"
ssh bd-10 "sudo mariadb" < esquema.sql

echo "== 2/4  Programas y archivos en web-10 (tarda unos minutos) =="
ssh web-10 "sudo bash -s" <<'REMOTO'
set -e
export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a
APT="apt-get -qq -o DPkg::Lock::Timeout=300 -o Dpkg::Options::=--force-confold"
$APT update </dev/null
$APT upgrade -y </dev/null >/dev/null
$APT install -y nginx python3-flask python3-pymysql gunicorn mariadb-client auditd libpam-google-authenticator </dev/null >/dev/null
rm -rf /opt/incidentes
mkdir -p /opt/incidentes /etc/incidentes
chmod 700 /etc/incidentes
REMOTO
COPYFILE_DISABLE=1 tar -cf - app.py plantillas estaticos |
  ssh web-10 "sudo tar -C /opt/incidentes --no-same-owner --warning=no-unknown-keyword -xf - && sudo chmod -R u=rwX,go=rX /opt/incidentes"
ssh web-10 "sudo tee /etc/systemd/system/incidentes.service >/dev/null" < incidentes.service
ssh web-10 "sudo tee /etc/nginx/sites-available/incidentes >/dev/null" < nginx-incidentes.conf

echo "== 3/4  Credenciales y HTTPS =="
CLAVE_BD=$(openssl rand -hex 24)
printf "CREATE OR REPLACE USER 'app_10'@'10.10.1.10' IDENTIFIED BY '%s';\nGRANT SELECT, INSERT ON ti3062_10.* TO 'app_10'@'10.10.1.10';\n" "$CLAVE_BD" |
  ssh bd-10 "sudo mariadb"
printf 'DB_HOST=10.10.2.10\nDB_NAME=ti3062_10\nDB_USER=app_10\nDB_PASS=%s\nSECRET_KEY=%s\n' "$CLAVE_BD" "$(openssl rand -hex 32)" |
  ssh web-10 "sudo install -m 600 /dev/stdin /etc/incidentes/app.conf"
unset CLAVE_BD

ssh web-10 "sudo bash -s -- $IP_WEB" <<'REMOTO'
set -e
if [ ! -f /etc/ssl/certs/incidentes.crt ]; then
  openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj "/CN=incidentes-10" \
    -addext "subjectAltName=IP:$1" \
    -keyout /etc/ssl/private/incidentes.key -out /etc/ssl/certs/incidentes.crt 2>/dev/null
fi
chmod 600 /etc/ssl/private/incidentes.key
ln -sf /etc/nginx/sites-available/incidentes /etc/nginx/sites-enabled/incidentes
rm -f /etc/nginx/sites-enabled/default
nginx -t -q
systemctl daemon-reload
systemctl enable -q incidentes nginx
systemctl restart incidentes nginx
REMOTO

echo "== 4/4  Usuario de la aplicación =="
HASH=$(printf '%s' "$CLAVE_APP" | ssh web-10 "python3 -c 'import sys; from werkzeug.security import generate_password_hash as g; print(g(sys.stdin.read()))'")
unset CLAVE_APP CLAVE_APP2
printf "INSERT INTO usuarios (usuario, nombre, clave_hash) VALUES ('operador10', 'Analista de seguridad', '%s') ON DUPLICATE KEY UPDATE clave_hash = VALUES(clave_hash);\n" "$HASH" |
  ssh bd-10 "sudo mariadb ti3062_10"

sleep 2
CODIGO=$(ssh web-10 "curl -k -s -o /dev/null -w '%{http_code}' https://127.0.0.1/ingresar")
if [ "$CODIGO" = "200" ]; then
  echo; echo "LISTO. Abre en el navegador: https://$IP_WEB   (usuario: operador10)"
else
  echo; echo "Algo falló: la aplicación respondió $CODIGO. Copia este mensaje y envíalo."
  ssh web-10 "sudo journalctl -u incidentes -n 20 --no-pager" || true
  exit 1
fi
