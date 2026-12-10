# Endurecimiento, respaldo y pruebas (TI3062-10)

Scripts que se ejecutan desde el computador de administración, en este orden.
Ninguno contiene contraseñas ni llaves: se piden al ejecutar o se generan en cada equipo.

| Paso | Script | Qué hace |
|---|---|---|
| 1 | `1-cuentas.sh` | Grupos, usuarios admin10 / dev10 / audit10 con llave ED25519, directorios, sudo, TMOUT, auditd y UFW |
| 2 | `2-respaldo.sh` | Volumen LUKS en `/respaldos` (bd-10), respaldo diario con cron y restauración de prueba |
| A | `5-pruebas.sh A` | Pruebas de base de datos, red, cuentas, firewall, respaldo y rendimiento |
| 3 | `3-acceso.sh` | TOTP para administración y endurecimiento de SSH (se deshace solo en 20 minutos si no se confirma) |
| 4 | `4-confirmar.sh` | Confirma el acceso nuevo y desactiva la cuenta inicial `ubuntu` |
| B, C | `5-pruebas.sh B` y `C` | Pruebas de SSH, TOTP, sudo, auditoría y acceso desde otra red |

No se deben capturar los códigos QR, las claves secretas ni los códigos de emergencia del paso 3.
