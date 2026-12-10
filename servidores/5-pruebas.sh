#!/bin/bash
# Ejecuta las pruebas, muestra cada bloque para tomar la captura y guarda los resultados.
#   bash servidores/5-pruebas.sh A    (después del paso 2)
#   bash servidores/5-pruebas.sh B    (después del paso 4)
#   bash servidores/5-pruebas.sh C    (conectada a los datos del celular: prueba P20)
set -uo pipefail
PARTE=${1:-}
IP=$(ssh -G web-10 | awk '$1=="hostname"{print $2}')
SALIDA=~/Downloads/resultados-$PARTE.txt

# Muestra el comando junto al nombre del equipo y luego lo ejecuta
FUNCION='correr() { printf "\n%s \$ %s\n" "$(hostname)" "$1"; eval "$1" </dev/null 2>&1; }'

bloque() { clear || true; echo "######## $1 ########"; }
pausa() { echo; read -r -p ">>> Toma la captura '$1' y presiona Enter " < /dev/tty; }
en() { { echo "$FUNCION"; cat; } | ssh "$1" "sudo bash -s"; }   # parte A: como ubuntu

parte_a() {
  bloque "web-10: usuario de la base de datos y credenciales (P3, P16)"
  en web-10 <<'REMOTO'
correr 'ls -l /etc/incidentes/app.conf'
correr 'grep -rn "DB_PASS" /opt/incidentes'
export MYSQL_PWD="$(sed -n 's/^DB_PASS=//p' /etc/incidentes/app.conf)"
correr "mariadb -h 10.10.2.10 -u app_10 ti3062_10 -e 'SHOW GRANTS' | sed 's/ IDENTIFIED BY PASSWORD.*//'"
correr "mariadb -h 10.10.2.10 -u app_10 ti3062_10 -e 'DELETE FROM incidentes'"
REMOTO
  pausa A1

  bloque "bd-10: usuarios, contraseñas y salida a Internet (P3, P15, P4)"
  en bd-10 <<'REMOTO'
correr "mariadb -e \"SELECT user, host FROM mysql.user WHERE user='app_10'\""
correr 'mariadb -e "SELECT usuario, LEFT(clave_hash, 10) FROM ti3062_10.usuarios"'
correr 'ping -c 3 -W 2 8.8.8.8'
correr 'curl -sS -m 5 https://example.com'
REMOTO
  pausa A2

  n=3
  for S in web-10 bd-10; do
    bloque "$S: cuentas, directorios y auditoría (P10, P17)"
    en $S <<'REMOTO'
correr 'getent group administracion desarrollo auditoria'
correr 'ls -ld /srv/administracion /srv/desarrollo /srv/auditoria'
correr 'sudo -u dev10 ls /srv/auditoria'
correr 'systemctl is-active auditd'
correr 'auditctl -l'
REMOTO
    pausa A$n; n=$((n+1))
  done

  for S in web-10 bd-10; do
    bloque "$S: firewall y puertos (P19)"
    en $S <<'REMOTO'
correr 'ufw status verbose'
correr 'ss -tlnH | awk "{print \$4}" | sort -u'
REMOTO
    pausa A$n; n=$((n+1))
  done

  bloque "web-10 y bd-10: actualizaciones (P22)"
  for S in web-10 bd-10; do
    en $S <<'REMOTO'
correr 'apt list --upgradable 2>/dev/null | head -8'
correr 'grep -E "^(Start-Date|Commandline)" /var/log/apt/history.log | tail -4 | cut -c1-110'
REMOTO
  done
  pausa A7

  bloque "Desde el computador, hacia Internet (P2, P9, P21)"
  for puerto in 22 3306; do
    echo; echo "mac \$ nc -z -G 5 10.10.2.10 $puerto"
    nc -z -G 5 10.10.2.10 $puerto 2>&1 && echo "CONECTÓ (no debería)" || echo "Sin acceso al puerto $puerto"
  done
  echo; echo "mac \$ curl -ik https://IP_PUBLICA/incidentes"
  curl -ik -s https://$IP/incidentes | grep -i -E "^(HTTP|location)"
  echo; echo "mac \$ (enviar 2 MB) https://IP_PUBLICA/"
  printf 'Respuesta: '; head -c 2000000 /dev/zero | curl -k -s -o /dev/null -w "%{http_code}\n" --data-binary @- https://$IP/
  pausa A8

  bloque "bd-10: respaldo, restauración y volumen cifrado (P24, P25, P8)"
  en bd-10 <<'REMOTO'
DISCO=$(cryptsetup status respaldos | awk '/device:/{print $2}')
correr 'crontab -l | grep respaldo'
correr 'ls -lh /respaldos | tail -4'
ULTIMO=$(ls -1t /respaldos/*.sql | head -1)
mariadb -e "DROP DATABASE IF EXISTS prueba_restauracion"
correr 'mariadb -e "CREATE DATABASE prueba_restauracion"'
correr "mariadb prueba_restauracion < $ULTIMO"
correr 'mariadb -e "SELECT (SELECT COUNT(*) FROM prueba_restauracion.incidentes) AS restaurados, (SELECT COUNT(*) FROM ti3062_10.incidentes) AS originales"'
mariadb -e "DROP DATABASE prueba_restauracion"
correr "grep -c 'INSERT INTO' $ULTIMO"
correr 'umount /respaldos && cryptsetup close respaldos && echo volumen cerrado'
correr "tr '\\0' '\\n' < $DISCO | grep -a -c 'INSERT INTO'"
correr "cryptsetup open --key-file /root/luks-respaldos.key $DISCO respaldos && mount /respaldos && echo volumen abierto otra vez"
REMOTO
  pausa A9

  bloque "Tiempo del listado con 500 incidentes (P26)"
  read -r -s -p "Contraseña de operador10 (la de la aplicación): " CLAVE < /dev/tty; echo
  ssh bd-10 "sudo mariadb ti3062_10" <<'SQL'
INSERT INTO incidentes (titulo, descripcion, severidad, usuario_id, activo_id)
SELECT CONCAT('Prueba de rendimiento ', seq), 'Registro de prueba', 'Baja',
       (SELECT MIN(id) FROM usuarios), (SELECT MIN(id) FROM activos) FROM seq_1_to_500;
SQL
  TARRO=$(mktemp)
  TOKEN=$(curl -ks -c "$TARRO" -b "$TARRO" https://$IP/ingresar | sed -n 's/.*name="token" value="\([^"]*\)".*/\1/p' | head -1)
  printf '%s' "$CLAVE" | curl -ks -o /dev/null -c "$TARRO" -b "$TARRO" --data-urlencode "token=$TOKEN" \
    --data-urlencode "usuario=operador10" --data-urlencode "clave@-" https://$IP/ingresar
  unset CLAVE
  echo "mac \$ medir https://IP_PUBLICA/incidentes (con sesión iniciada)"
  curl -ks -b "$TARRO" -o "$TARRO.html" -w "Código %{http_code}, tiempo total %{time_total} segundos\n" https://$IP/incidentes
  grep -o 'Incidentes registrados ([0-9]*)' "$TARRO.html"
  rm -f "$TARRO" "$TARRO.html"
  ssh bd-10 "sudo mariadb ti3062_10 -e \"DELETE FROM incidentes WHERE titulo LIKE 'Prueba de rendimiento %'\""
  echo "(los 500 registros de prueba ya se borraron)"
  pausa A10
}

parte_b() {
  local n=1
  for S in web-10 bd-10; do
    bloque "$S: SSH, llaves y cierre de sesión (P12, P14, P13)  - pide la contraseña sudo de admin10"
    ssh -t $S "printf '\n%s \$ sshd -T\n' \$(hostname); sudo sh -c '/usr/sbin/sshd -T | grep -E \"^(permitrootlogin|passwordauthentication|maxauthtries|maxsessions|clientalive|allowgroups)\"; for u in admin10 dev10 audit10; do ssh-keygen -lf /home/\$u/.ssh/authorized_keys; done'; bash -lc 'echo TMOUT=\$TMOUT segundos'"
    pausa B$n; n=$((n+1))
  done

  O="-o ControlPath=none -o IdentitiesOnly=yes -o ConnectTimeout=10"
  bloque "Intentos de acceso que deben fallar (P5, P11)"
  echo "mac \$ ssh con contraseña admin10@IP_PUBLICA"
  ssh $O -o BatchMode=yes -o PubkeyAuthentication=no -o PreferredAuthentications=password admin10@$IP true 2>&1 | sed "s/$IP/IP_PUBLICA/g"
  echo; echo "mac \$ ssh root@IP_PUBLICA"
  ssh $O -o BatchMode=yes -i ~/.ssh/admin10 root@$IP true 2>&1 | sed "s/$IP/IP_PUBLICA/g"
  echo; echo "mac \$ ssh con 4 llaves falsas admin10@IP_PUBLICA"
  D=$(mktemp -d); for i in 1 2 3 4; do ssh-keygen -q -t ed25519 -N "" -f $D/mala$i; done
  ssh $O -o BatchMode=yes -i $D/mala1 -i $D/mala2 -i $D/mala3 -i $D/mala4 admin10@$IP true 2>&1 | sed "s/$IP/IP_PUBLICA/g"
  rm -rf "$D"
  pausa B3

  bloque "Administrador sin código TOTP (P6): cuando pida 'Verification code', presiona solo Enter"
  echo "mac \$ ssh admin10@IP_PUBLICA"
  ssh $O -o NumberOfPasswordPrompts=1 -o LogLevel=ERROR -i ~/.ssh/admin10 admin10@$IP true 2>&1 | sed "s/$IP/IP_PUBLICA/g"
  pausa B4

  bloque "web-10: sudo no autorizado y revisión de auditoría (P7, P18)"
  ssh $O -i ~/.ssh/dev10 dev10@$IP 'for c in "sudo -n cat /etc/shadow" "ls /var/log/audit"; do printf "\n%s@%s \$ %s\n" $(whoami) $(hostname) "$c"; $c 2>&1; done'
  ssh $O -i ~/.ssh/audit10 audit10@$IP 'printf "\n%s@%s \$ sudo ausearch --input-logs -k uso_sudo -ua dev10\n" $(whoami) $(hostname); sudo -n /usr/sbin/ausearch --input-logs -k uso_sudo -ua dev10 -i 2>&1 | grep -E "type=(SYSCALL|PROCTITLE)" | tail -4; printf "\n%s@%s \$ sudo aureport --input-logs -au\n" $(whoami) $(hostname); sudo -n /usr/sbin/aureport --input-logs -au 2>&1 | tail -6'
  pausa B5
}

parte_c() {
  bloque "SSH desde una red no autorizada (P20)"
  echo "mac \$ nc -z -G 8 IP_PUBLICA 22"
  nc -z -G 8 $IP 22 2>&1 && echo "CONECTÓ (revisa que estés usando los datos del celular)" || echo "La conexión no se establece"
  pausa C1
}

case "$PARTE" in
  A|a) PARTE=A; SALIDA=~/Downloads/resultados-A.txt; parte_a 2>&1 | tee "$SALIDA" ;;
  B|b) PARTE=B; parte_b ;;
  C|c) parte_c ;;
  *) echo "Uso: bash servidores/5-pruebas.sh A   (o B, o C)"; exit 1 ;;
esac
echo; echo "TERMINADO"
