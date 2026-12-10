# Aplicación de registro de incidentes (TI3062-10)

- `app.py`, `plantillas/`, `estaticos/`: aplicación web (Flask) que corre en web-10.
- `esquema.sql`: tablas `usuarios`, `activos` e `incidentes` en bd-10.
- `mariadb-ti3062.cnf`: MariaDB escucha solo en la IP privada.
- `incidentes.service`: servicio sin privilegios; recibe las credenciales desde systemd.
- `nginx-incidentes.conf`: HTTPS y límites de tamaño, peticiones y conexiones.
- `instalar.sh`: instala todo desde el computador de administración (`bash aplicacion/instalar.sh`).
- `actualizar.sh`: copia los cambios de la aplicación a web-10 (`bash aplicacion/actualizar.sh`).

Las contraseñas no están en el repositorio. La de la base de datos se genera al instalar
y queda en `/etc/incidentes/app.conf` (solo root).
