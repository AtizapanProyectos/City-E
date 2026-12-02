# City E · Elías Rescala

Centro de inteligencia electoral de Naucalpan de Juárez, construido con Django.

La interfaz utiliza superficies blancas y grises, azul profundo y detalles dorados. El logo institucional se conserva en sus colores originales. Los colores de partidos y sentimiento se definen aparte para mantener legibles los datos.

En pantallas de hasta 1200 px, la navegación separa Mapa, Resultados, Promovidos y Escucha. Los mismos controles, formularios e importaciones están disponibles en móvil y escritorio. Las fuentes, Leaflet y Chart.js se sirven desde `static/vendor`, con sus licencias, y solo las teselas del mapa requieren un proveedor externo.

El tema está en `static/css/institucional.css`; la navegación adaptable y el ajuste del mapa al volver a una pestaña están en `static/js/institucional.js`. Los datos y operaciones existentes siguen en `static/js/mapa.js`.

## Despliegue

El botón Principales Hallazgos abre `static/data/principales_hallazgos.html`. Para actualizar el reporte, reemplazar ese archivo conservando el nombre y publicar el cambio. El HTML se muestra aislado en un iframe sin ejecutar scripts; puede incluir estilos y gráficos SVG. Los datos cargados de escucha social siguen guardándose aparte en el volumen.

Consultar [DEPLOY_RAILWAY.md](DEPLOY_RAILWAY.md). Se conserva el arranque con Procfile y la configuración de Railway existente, sin Docker. Las pruebas visuales deben usar una copia de SQLite en otro `DATA_DIR` para no alterar los registros originales.
