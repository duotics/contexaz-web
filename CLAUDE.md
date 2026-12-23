# Guía para agentes

Lee `README.md`, y `docs/diseno.md` antes de tocar lo visual.

- **Contenido solo en `data/*.json`.** Un dato vive en un solo archivo.
- **No inventes:** ni precios, plazos, mínimos, telas, normas o testimonios que Contexaz no haya confirmado.
- **Repositorio público:** nada interno, claves ni notas de trabajo.
- Sin frameworks ni librerías. CSP estricta: usa clases y archivos.
- Los `id` de `lineas.json` son direcciones publicadas, y los códigos `?u=` viajan en mensajes de WhatsApp: no cambies su formato ni borres prendas, cuellos o diseños.
- Todo efecto respeta `prefers-reduced-motion`, funciona con teclado y deja la página completa sin JavaScript ni WebGL.
- El motor 3D se prueba **con GPU real en Windows**: el sombreador se compila en Direct3D y ahí aparecen demoras que no se ven en Linux.
- Al terminar: `VERSION` y `CHANGELOG.md`.
