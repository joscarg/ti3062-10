#!/bin/bash
# Paso 4: confirma que el acceso con admin10 + TOTP funciona, quita el seguro
# y desactiva la cuenta inicial "ubuntu" (quedan tres usuarios).
set -euo pipefail
for S in bd-10 web-10; do
  echo "== $S (pedirá el código si hace falta y la contraseña sudo de admin10) =="
  ssh -t $S "sudo sh -c 'systemctl stop revertir-ssh.timer && chage -E 0 ubuntu' && echo 'Confirmado en $S'"
done
echo; echo "PASO 4 TERMINADO"
