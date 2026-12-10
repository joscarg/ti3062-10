#!/bin/bash
# Paso 3: segundo factor (TOTP) para administración y endurecimiento de SSH.
# Tiene un seguro: si no se confirma con 4-confirmar.sh, en 20 minutos se deshace solo.
set -euo pipefail

echo "Se mostrará un código QR por cada servidor. Escanéalo con Google Authenticator"
echo "y escribe el número de 6 dígitos que te muestre. NO tomes captura de esta parte."
for S in bd-10 web-10; do
  echo; read -r -p "Presiona Enter para ver el QR de $S "
  ssh -t $S "sudo -H -u admin10 google-authenticator -t -d -f -r 3 -R 30 -w 3 -e 2 -Q UTF8 -l admin10@$S -i TI3062-10"
  ssh $S "sudo test -s /home/admin10/.google_authenticator" || { echo "No quedó configurado en $S. Ejecuta de nuevo."; exit 1; }
  read -r -p "Guarda en privado los códigos de emergencia y presiona Enter para borrar la pantalla "
  clear || true
done

# Primero bd-10: se llega a ella pasando por web-10
for S in bd-10 web-10; do
  echo "== Endureciendo SSH en $S =="
  ssh $S "sudo bash -s" <<'REMOTO'
set -e
[ -f /root/pam-sshd.antes ] || cp /etc/pam.d/sshd /root/pam-sshd.antes
cat > /etc/ssh/sshd_config.d/00-ti3062-10.conf <<'FIN'
# TI3062-10: endurecimiento de SSH
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
KbdInteractiveAuthentication yes
UsePAM yes
MaxAuthTries 3
MaxSessions 3
LoginGraceTime 60
ClientAliveInterval 300
ClientAliveCountMax 2
X11Forwarding no
AllowGroups administracion desarrollo auditoria

# Administración necesita llave y además código TOTP
Match Group administracion
    AuthenticationMethods publickey,keyboard-interactive
FIN
sed -i 's/^@include common-auth/# @include common-auth  (TI3062: sin clave; el segundo factor es TOTP)/' /etc/pam.d/sshd
grep -q pam_google_authenticator /etc/pam.d/sshd || sed -i '/common-auth/a auth required pam_google_authenticator.so' /etc/pam.d/sshd
mkdir -p /run/sshd
sshd -t
systemctl stop revertir-ssh.timer 2>/dev/null || true
systemd-run --quiet --on-active=20min --unit=revertir-ssh /bin/sh -c 'rm -f /etc/ssh/sshd_config.d/00-ti3062-10.conf; cp /root/pam-sshd.antes /etc/pam.d/sshd; systemctl restart ssh'
systemctl restart ssh
REMOTO
done

cp ~/.ssh/config ~/.ssh/config.antes
sed -e 's/User ubuntu/User admin10/' -e 's#IdentityFile ~/.ssh/llave-10.pem#IdentityFile ~/.ssh/admin10#' ~/.ssh/config.antes > ~/.ssh/config
if ! grep -q ControlMaster ~/.ssh/config; then
  printf '\nHost web-10 bd-10\n  ControlMaster auto\n  ControlPath ~/.ssh/cm-%%C\n  ControlPersist 20m\n' >> ~/.ssh/config
fi

echo
echo "PASO 3 APLICADO. Ahora, en OTRA ventana de Terminal, prueba:   ssh bd-10"
echo "Pedirá el código de web-10 y luego el de bd-10."
echo "Si entras, ejecuta antes de 20 minutos:   bash servidores/4-confirmar.sh"
