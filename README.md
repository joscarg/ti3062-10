# ti3062-10

Sistema web de gestión y planificación del Proyecto Integrador TI3062: registro de incidentes de seguridad.

- **Autor:** Jordana Garcia
- **URL publicada:** https://ti3062-10.pages.dev

## Uso

1. Abre la URL publicada. La primera vez se carga `data/proyecto-10.json`.
2. Los cambios se guardan en el navegador (IndexedDB).
3. Usa **Exportar JSON** para respaldar y reemplaza `data/proyecto-10.json` en el repositorio.
4. Usa **Importar JSON** para restaurar el proyecto (reemplaza el que está abierto).
5. En **Documento**, usa **Generar PDF**: el archivo se descarga directamente.
6. Para reutilizar el sistema, en **Proyecto** usa **Nuevo proyecto**. Cada proyecto se guarda por separado en el navegador y se puede exportar, importar y generar su propio PDF.

El PDF se crea en el navegador con la librería [pdfmake](https://github.com/bpampuch/pdfmake) (licencia MIT, carpeta `lib/`).

Para probarlo en tu computador: `python3 -m http.server 8000` y abre http://localhost:8000

## Estado

Etapa 7: sistema completo: panel, planificación, problemática, requerimientos, análisis cloud, controles NIST, bitácora con evidencias, validación, cierre, generación del PDF y exportación/importación.
