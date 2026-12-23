/* Antes de pintar: marca que hay JavaScript. Si el resto no llega en 5 s, se quita y la página queda completa. */
(function (h) { h.classList.add('js'); setTimeout(function () { if (!h.classList.contains('listo')) h.classList.remove('js'); }, 5000); })(document.documentElement);
