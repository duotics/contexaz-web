# /ordenar/ — armador completo

Página con cabecera y pie, **sin enlaces desde el sitio y sin indexar**. Se entra solo con la dirección. No está protegida: quien tenga el enlace puede abrirla.

| | Portada (`/#armar`) | `/ordenar/` |
|---|---|---|
| Pasos | Prenda, colores, pedido | Prenda, color, diseño, tu marca, tallas |
| Prendas por pedido | Una | Varias (hasta 20 modelos) |
| Tallas | Las ve el asesor | Por talla, por persona o mixtas; la suma debe dar la cantidad |
| Salida | Mensaje de WhatsApp | Mensaje de WhatsApp o texto copiado |

- `plantillas/armador.php` y `assets/js/armador.js` sirven a las dos. `plantillas/ordenar.php` y `assets/js/pedido.js` son solo de esta página.
- No guarda nada en el servidor. El borrador vive en la pestaña (`sessionStorage`) y se borra al cerrarla. El logo no se guarda: al recargar hay que volver a elegirlo.
- Un pedido muy largo sale por WhatsApp sin la lista de personas, con aviso para copiarlo completo.

## Cómo se mantiene fuera de los buscadores
`noindex, nofollow` en la cabecera HTTP y en la página; fuera de `sitemap.xml` y `llms.txt`; ningún enlace apunta a ella. No la agregues a `robots.txt`: la haría pública y además impediría que el buscador lea el `noindex`.

## Para abrirla al público
1. Quitar `ordenar` de las dos condiciones de `noindex` (`index.php` y `plantillas/base.php`) y darle descripción y dirección canónica en `base.php`.
2. Agregarla a `sitemap.xml` y enlazarla desde el menú o desde el armador de la portada.
