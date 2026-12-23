<?php /** Armador completo. Página sin enlaces desde el sitio y con noindex: se entra solo con la dirección. Ver docs/ordenar.md */ $a = dato('armador'); $completo = true; ?>
<section class="armar" id="armar" aria-labelledby="t-armar">
  <div class="armar__cabeza"><h1 id="t-armar">Arma tu pedido</h1><p>Diseña una prenda, reparte las tallas y agrégala. Repite con las que necesites.</p></div>
  <div class="puesto armar__puesto" data-puesto="armar"><img src="<?= recurso('assets/image/prendas/armar.webp') ?>" width="900" height="1000" alt=""><p class="armar__pista" data-pista hidden>Arrastra para girar</p></div>
  <noscript><p class="armar__sin"><a class="boton boton--tinta" href="<?= e(whatsapp()) ?>">Pide tu cotización por WhatsApp</a></p></noscript>
  <?php include __DIR__ . '/armador.php'; ?>
</section>

<section class="orden" id="pedido" aria-labelledby="t-pedido">
  <div class="ancho orden__rejilla">
    <div>
      <h2 id="t-pedido" tabindex="-1">Tu pedido</h2>
      <p class="grande" data-vacio>Las prendas que agregues aparecen aquí.</p>
      <ol class="piezas" data-lista></ol>
      <p><button class="enlace" type="button" data-otra-prenda>Agregar otra prenda</button></p>
    </div>
    <form class="orden__datos" data-datos novalidate>
      <h3>Datos del pedido</h3>
      <p class="campo"><label for="o-nombre">Nombre o institución</label><input id="o-nombre" name="nombre" type="text" maxlength="100" autocomplete="organization" required></p>
      <p class="campo"><label for="o-contacto">Persona de contacto</label><input id="o-contacto" name="contacto" type="text" maxlength="100" autocomplete="name"></p>
      <div class="orden__dos">
        <p class="campo"><label for="o-linea">Línea</label><select id="o-linea" name="linea"><option value="">Elige una</option><?php foreach (dato('lineas') as $l): ?><option><?= e($l['corto']) ?></option><?php endforeach; ?><option>Personalizado</option></select></p>
        <p class="campo"><label for="o-fecha">¿Para cuándo?</label><input id="o-fecha" name="fecha" type="date"></p>
      </div>
      <p class="campo"><label for="o-obs">Observaciones</label><textarea id="o-obs" name="obs" rows="3" maxlength="400"></textarea></p>
      <p class="orden__total" data-resumen></p>
      <p class="acciones"><a class="boton boton--naranja" data-enviar-pedido href="<?= e(whatsapp()) ?>" target="_blank" rel="noopener"><?= icono('wa') ?>Enviar por WhatsApp</a><button class="enlace" type="button" data-copiar>Copiar pedido</button></p>
      <p class="nota" data-largo hidden>El pedido es largo. En WhatsApp sale sin la lista de personas: cópialo y pégalo completo en el chat.</p>
      <p class="orden__estado" role="status" data-estado-pedido></p>
      <p class="nota">Un asesor revisa el pedido contigo y te da el precio y la fecha. Si tienes fotos de referencia, envíalas en el mismo chat.</p>
      <details class="orden__ver"><summary>Ver el mensaje</summary><div class="globo"><p data-globo-pedido></p></div></details>
    </form>
  </div>
</section>
