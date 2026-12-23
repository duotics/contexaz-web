# contexaz-web

Sitio de Contexaz (Confecciones Textiles Azogues): https://contexaz.net

PHP 8.2+ simple, sin base de datos, composer ni librerías. Funciona igual en la raíz del dominio y en una subcarpeta (local: http://localhost:8802/contexaz-web/).

| Ruta | Qué es |
|---|---|
| `data/*.json` | **Todo el contenido.** `sitio.json`: teléfonos, dirección y redes. `lineas.json`: las seis líneas y sus páginas. `armador.json`: opciones del armador |
| `plantillas/` | Una por sección. `linea.php` es la página de cada línea |
| `app/` | Rutas y ayudas (`nucleo.php`), datos estructurados (`esquema.php`), `llms.txt` y envío del formulario (`enviar.php`) |
| `assets/js/prenda.js` + `assets/3d/*.cx` | Motor y telas 3D. Ver `docs/prenda.md` |
| `assets/js/armador.js` | Opciones → prenda → mensaje de WhatsApp. En la portada tiene 3 pasos |
| `/ordenar/` (`plantillas/ordenar.php`, `assets/js/pedido.js`) | Armador completo con varias prendas y tallas. Sin enlaces y sin indexar. Ver `docs/ordenar.md` |
| `temp/old/` | Copia estática de la web anterior, para comparar. No se indexa. Borrar cuando ya no haga falta |

## Cambios frecuentes
- **WhatsApp, teléfono o dirección:** `data/sitio.json`; el WhatsApp y el teléfono también salen en una respuesta de `data/portada.json`.
- **Color del armador:** agregar `["código", "Nombre"]` en `data/armador.json`. Prendas y detalles nuevos: `docs/prenda.md`.
- **Línea nueva:** bloque en `data/lineas.json`, su color en `assets/css/sitio.css` (`.l-<id>`) y su foto en `assets/image/prendas/<id>.webp`. Entra sola en el menú, el sitemap y `llms.txt`.

## Formulario
Copia `config.example.php` a `config.php` y pon las claves de Cloudflare Turnstile. Sin claves, el formulario no se muestra y queda WhatsApp.

## Demo
En un servidor de pruebas, pon su dirección en `url` de `config.php`. Los enlaces y los mensajes la usan, y todas las páginas llevan `noindex`. En producción se deja vacía.

## Reglas
- La CSP no permite estilos ni scripts en línea.
- Solo datos confirmados por Contexaz: sin precios, plazos, mínimos ni garantías inventados.
