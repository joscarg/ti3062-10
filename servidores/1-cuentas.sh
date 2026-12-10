#!/bin/bash
# Paso 1: grupos, usuarios, directorios, sudo, cierre de sesión, firewall UFW y auditd (web-10 y bd-10).
# Se ejecuta en el computador de administración. No bloquea el acceso actual.
set -euo pipefail
cd "$(dirname "$0")"

for u in admin10 dev10 audit10; do
  [ -f ~/.ssh/$u ] || ssh-keygen -q -t ed25519 -N "" -C "$u" -f ~/.ssh/$u
done

echo "Crea la contraseña que admin10 usará para sudo (10 caracteres o más). No se ve al escribir."
read -r -s -p "Contraseña: " C1; echo
read -r -s -p "Repítela:   " C2; echo
if [ "$C1" != "$C2" ] || [ "${#C1}" -lt 10 ]; then echo "No coinciden o es muy corta. Ejecuta de nuevo."; exit 1; fi

for S in bd-10 web-10; do
  echo; echo "== $S =="
  ssh $S "sudo bash -s -- $S '$(cat ~/.ssh/admin10.pub)' '$(cat ~/.ssh/dev10.pub)' '$(cat ~/.ssh/audit10.pub)'" <<'REMOTO'
set -e
SERVIDOR=$1

# Grupos, usuarios con llave ED25519 propia y un directorio restringido por área
for par in "administracion:admin10:$2" "desarrollo:dev10:$3" "auditoria:audit10:$4"; do
  IFS=: read -r grupo usuario llave <<< "$par"
  getent group "$grupo" >/dev/null || groupadd "$grupo"
  id "$usuario" >/dev/null 2>&1 || useradd -m -s /bin/bash -G "$grupo" "$usuario"
  chmod 750 "/home/$usuario"
  install -d -m 700 -o "$usuario" -g "$usuario" "/home/$usuario/.ssh"
  echo "$llave" > "/home/$usuario/.ssh/authorized_keys"
  chown "$usuario:$usuario" "/home/$usuario/.ssh/authorized_keys"
  chmod 600 "/home/$usuario/.ssh/authorized_keys"
  install -d -m 2770 -o root -g "$grupo" "/srv/$grupo"
done

# sudo: solo administración puede todo; los demás, comandos específicos
if [ "$SERVIDOR" = "web-10" ]; then SERVICIO=incidentes; else SERVICIO=mariadb; fi
cat > /tmp/sudo-ti3062 <<FIN
# TI3062-10: permisos de sudo por grupo
%administracion ALL=(ALL:ALL) ALL
%desarrollo ALL=(root) NOPASSWD: /usr/bin/systemctl restart $SERVICIO, /usr/bin/systemctl --no-pager status $SERVICIO, /usr/bin/journalctl --no-pager -u $SERVICIO
%auditoria ALL=(root) NOPASSWD: /usr/sbin/ausearch, /usr/sbin/aureport
FIN
visudo -cqf /tmp/sudo-ti3062
install -m 440 /tmp/sudo-ti3062 /etc/sudoers.d/ti3062-10
rm /tmp/sudo-ti3062

# Cierre de la sesión de terminal tras 10 minutos sin uso
printf 'TMOUT=600\nreadonly TMOUT\nexport TMOUT\n' > /etc/profile.d/99-tmout.sh

# Auditoría
cat > /etc/audit/rules.d/ti3062-10.rules <<'FIN'
-w /etc/passwd -p wa -k cuentas
-w /etc/group -p wa -k cuentas
-w /etc/shadow -p wa -k cuentas
-w /etc/sudoers -p wa -k sudoers
-w /etc/sudoers.d/ -p wa -k sudoers
-w /usr/bin/sudo -p x -k uso_sudo
-w /etc/ssh/sshd_config -p wa -k sshd
-w /etc/ssh/sshd_config.d/ -p wa -k sshd
-w /usr/sbin/sshd -p x -k acceso_ssh
FIN
systemctl enable -q auditd
augenrules --load >/dev/null

# Firewall del sistema
ufw default deny incoming >/dev/null
ufw default allow outgoing >/dev/null
if [ "$SERVIDOR" = "web-10" ]; then
  ufw allow 22/tcp >/dev/null
  ufw allow 80/tcp >/dev/null
  ufw allow 443/tcp >/dev/null
else
  ufw allow from 10.10.1.10 to any port 22 proto tcp >/dev/null
  ufw allow from 10.10.1.10 to any port 3306 proto tcp >/dev/null
fi
ufw --force enable >/dev/null
echo "Listo en $SERVIDOR: usuarios, sudo, TMOUT, auditd y UFW"
REMOTO
  printf 'admin10:%s\n' "$C1" | ssh $S "sudo chpasswd"
done
unset C1 C2
echo; echo "PASO 1 TERMINADO"
