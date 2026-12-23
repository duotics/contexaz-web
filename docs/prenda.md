# La prenda 3D

No hay modelos comprados ni three.js.

1. `docs/generadores/prendas.mjs` define maniquí y prenda como funciones de distancia, saca la malla y **simula la tela** (de ahí salen las arrugas). Escribe `assets/3d/*.cx` (77–160 KB cada una; solo baja la que se usa).
2. `assets/js/prenda.js` la dibuja con WebGL2. Cada punto guarda su posición de reposo; con ella el sombreador pinta costuras, franjas, botones, bolsillos y logo sin texturas.

| Malla | Prendas |
|---|---|
| `corta`, `larga` | Camiseta, polo, camisa, blusa médica, filipina |
| `casaca` | Casaca |
| `pantalon`, `short` | Parte de abajo |

**Regenerar:** `node docs/generadores/prendas.mjs corta` (unos 10 s). La sisa, el escote y los brazos están escritos en el generador **y** en el sombreador: si cambia uno, cambia el otro.

## Código de un diseño
`prenda.manga.cuello.abajo.diseño.cuerpo.mangas.detalle.pantalón.reflectivo`, por ejemplo `polo.corta.polo.pantalon.hombros.111821.111821.ff5f00.b9a27c.0`. Se abre con `?u=<código>#armar`.

## Rendimiento
- Se pide WebGL solo con tarjeta gráfica (`failIfMajorPerformanceCaveat`). Sin ella quedan las fotos, y el armador dibuja un cuadro por cambio.
- La resolución baja sola si el equipo no alcanza. `?gl=sw` fuerza el 3D para pruebas sin GPU.

## Agregar algo al armador

| Nivel | Pedido | Dónde se cambia | Qué implica |
|---|---|---|---|
| 1 | Color, texto, talla, técnica; quitar una prenda de la lista | `data/armador.json` | Nada más |
| 2 | Prenda nueva con mangas, cuello, cierre y bolsillos que ya existen | `data/armador.json` | Revisar cómo se ve |
| 3 | Dibujo, cuello, cierre o bolsillo nuevo | Sombreador en `prenda.js` y su nombre en `data/armador.json` | Programar y probar con todas las prendas que lo usen |
| 4 | Silueta nueva (falda, chaleco, mandil, gorra, capucha) | Generador, sombreador, motor y `data/armador.json` | Modelar, simular la tela, programar y probar. Suma un archivo de unos 80 a 160 KB que baja solo si se elige |

### Nivel 2: prenda con piezas que ya existen
Agrega un renglón en `prendas`:
```json
{ "id": "buzo", "nombre": "Buzo", "mangas": ["larga"], "cuellos": ["alto"], "cierre": "nada", "bolsillo": "nada" }
```
- `mangas`: `corta`, `larga`. `cuellos`: `redondo`, `v`, `polo`, `alto`. `cierre`: `nada`, `polo`, `botones`, `chef`, `cierre`. `bolsillo`: `nada`, `pecho`, `bajos`.
- El primero de cada lista es el que sale por defecto. `malla: "casaca"` usa el cuerpo ancho.

### Nivel 3: detalle nuevo
1. **Dibujo:** un caso más en `dibujo()` del sombreador, su número en `PATRON` y su nombre en `disenos`.
2. **Cierre o bolsillo:** un caso más donde se leen `uDet.x` y `uDet.y`, y su número en `CIERRE` o `BOLSILLO`.
3. **Cuello:** además del número en `CUELLO`, si tiene volumen hay que generarlo en `cuello()` del generador y volver a crear las mallas de arriba.

### Nivel 4: silueta nueva
1. **Reunir referencias:** fotos de frente, espalda y lado, medidas de una talla y qué se podrá elegir.
2. **Dar forma:** describir la prenda como volumen en `docs/generadores/prendas.mjs`, sobre el maniquí.
3. **Simular la tela:** `node docs/generadores/prendas.mjs <nombre>` escribe `assets/3d/<nombre>.cx`. Se repite hasta que caiga bien.
4. **Dibujar costuras y detalles** en el sombreador, con los mismos cortes que el generador.
5. **Registrarla:** medidas en `MANGA` o `BAJO` de `prenda.js` y su renglón en `data/armador.json`. Si no es una prenda de arriba, pantalón o pantaloneta (gorra, mandil), el motor necesita una parte nueva.
6. **Probar:** todos los colores, dibujos y logos; Windows con tarjeta gráfica, un celular y un equipo sin 3D.
7. **Aprobar** la vista con Contexaz antes de publicar.

### Reglas
- No borres ni renombres un `id`: los códigos viajan en mensajes de WhatsApp. Un código que ya no existe se ignora.
- El armador es una muestra, no el catálogo. Lo que no está se pide a un asesor, y los modelos nuevos se cuentan con foto y texto en la página de su línea (`data/lineas.json`).
