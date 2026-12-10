#!/bin/bash
# Copia los cambios de la aplicación a web-10. No toca contraseñas ni la base de datos.
set -euo pipefail
cd "$(dirname "$0")"
COPYFILE_DISABLE=1 tar -cf - app.py plantillas estaticos |
  ssh web-10 "sudo tar -C /opt/incidentes --no-same-owner --warning=no-unknown-keyword -xf - && sudo chmod -R u=rwX,go=rX /opt/incidentes && sudo systemctl restart incidentes && sleep 2 && curl -k -s -o /dev/null -w 'Respuesta de la aplicacion: %{http_code}\n' https://127.0.0.1/ingresar"
echo "Si dice 200, recarga la pagina en el navegador."
