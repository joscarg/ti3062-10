#!/bin/bash
# Cambia la apariencia de la aplicación en web-10 (plantillas y estilos).
# No toca el código, las contraseñas ni la base de datos.
#   bash actualizar.sh          instala la apariencia nueva
#   bash actualizar.sh volver   deja la que había antes
set -euo pipefail
cd "$(dirname "$0")"

echo "== 1/2  Enviando archivos (puede pedir el código del celular) =="
COPYFILE_DISABLE=1 tar -czf - plantillas estaticos | ssh web-10 "cat > apariencia.tgz"
ssh web-10 "cat > apariencia-remoto.sh" <<'REMOTO'
set -euo pipefail
modo="$1"
nuevo="$2"
copia=/root/apariencia-anterior.tgz
cd /opt/incidentes
# Copia encima de lo que hay, sin borrar carpetas.
poner() {
  temporal=$(mktemp -d) &&
  tar -xzf "$1" -C "$temporal" --no-same-owner --warning=no-unknown-keyword &&
  cp -R "$temporal/plantillas/." plantillas/ &&
  cp -R "$temporal/estaticos/." estaticos/ &&
  chmod -R u=rwX,go=rX plantillas estaticos &&
  systemctl restart incidentes &&
  sleep 3
}
responde() { curl -k -s -o /dev/null -w '%{http_code}' https://127.0.0.1/ingresar; }

if [ "$modo" = volver ]; then
  [ -f "$copia" ] || { echo "No hay una copia anterior."; exit 1; }
  poner "$copia"
else
  # La copia se hace solo la primera vez, para no pisar la original.
  [ -f "$copia" ] || tar -czf "$copia" plantillas estaticos
  if ! poner "$nuevo" || [ "$(responde)" != 200 ]; then
    echo "La aplicación no respondió bien: se deja la versión anterior."
    poner "$copia"
    exit 1
  fi
fi
echo "Respuesta de la aplicación: $(responde)"
REMOTO

echo "== 2/2  Instalando (pide la contraseña de sudo de admin10) =="
ssh -t web-10 "sudo bash apariencia-remoto.sh '${1:-instalar}' \"\$PWD/apariencia.tgz\"; r=\$?; rm -f apariencia-remoto.sh apariencia.tgz; exit \$r"
echo "Si dice 200, recarga la página en el navegador con Cmd + Shift + R."
