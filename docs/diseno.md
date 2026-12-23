# Diseño

Una idea manda: **la X del logo es una puntada en cruz**. El hilo naranja es el protagonista y su verbo es *coser*.

| Del logo | En el sitio |
|---|---|
| Hilo naranja | Teje la prenda al aparecer y cose cada cambio de color; pespunte de botones; avance del scroll bajo el menú |
| La X | Marca del color elegido, abrir y cerrar preguntas, diseño «Puntadas» |
| Barra diagonal | Diseño «Diagonal» del armador |
| «Pasión en cada puntada» | Sección de bordado: lo que se escribe se borda puntada por puntada |

## Color
El fondo no compite con la prenda. Portada blanca, cierre crudo `#efe9dc` y un tono bajo por línea (`.l-<id>` en `sitio.css`), todos con la misma textura de tejido (`assets/image/tela.webp`, transparente: toma el color de abajo). El naranja `#ff5f00` queda para el hilo, el botón principal y el logo. Texto en `#111821`.

En la portada el título pasa por delante de la prenda: usa ahí prendas claras o vivas, nunca oscuras (`PORTADA` en `sitio.js`).

## Logo
Redibujado con rectas y arcos sobre el PNG oficial (`data/logo.json`, `assets/image/logo-contexaz.svg`). Letras `#111821` e hilo naranja; sobre fondo oscuro solo cambian las letras a blanco.

## Hilo suelto
En el bordado, la última puntada deja un hilo que se mueve con el viento (`bordado.js`). Se detiene con el botón de pausa y queda quieto si la persona pidió menos movimiento.

## Tipografía
Rubik 700 y 400, por sus curvas cuadradas como las del logo. Licencia OFL (`assets/fonts/OFL-rubik.txt`), recortada al alfabeto latino.

## El lienzo entre dos líneas
El `<canvas>` es fijo y va con `z-index: 1`. «Fabricamos» queda detrás y «tu uniforme» delante. Para que funcione, `.inicio` no puede crear su propio contexto de apilamiento (ni `z-index`, ni `transform`, ni `opacity`).

## Puestos
Cada `[data-puesto]` marca dónde va la prenda. `sitio.js` busca el más visible y lleva la prenda hasta ahí. Sin 3D, el mismo lugar muestra una foto fija.
