<?php $c = dato('portada')['contacto']; $d = $s['direccion']; ?>
<section class="contacto" id="contacto" aria-labelledby="t-contacto">
  <div class="ancho">
    <h2 class="contacto__titulo" id="t-contacto"><?= e($c['titulo'][0]) ?> <span><?= e($c['titulo'][1]) ?></span></h2>
    <div class="contacto__rejilla">
      <div class="contacto__wa">
        <p class="grande"><?= e($c['texto']) ?></p>
        <p><a class="boton boton--tinta boton--grande" href="<?= e(whatsapp()) ?>" target="_blank" rel="noopener"><?= icono('wa') ?><?= e($c['boton']) ?></a></p>
        <dl class="datos">
          <div><dt>WhatsApp</dt><dd><?= e($s['whatsapp']['visible']) ?></dd></div>
          <div><dt>Teléfono</dt><dd><a href="tel:<?= e($s['telefono']['numero']) ?>"><?= e($s['telefono']['visible']) ?></a></dd></div>
          <div><dt>Correo</dt><dd><a href="mailto:<?= e($s['correo']) ?>"><?= e($s['correo']) ?></a></dd></div>
          <div><dt>Dirección</dt><dd><?= e($d['calle']) ?>. <?= e("{$d['ciudad']}, {$d['pais']}") ?></dd></div>
        </dl>
        <?php if ($turnstile !== ''): ?>
        <details class="correo" data-correo>
          <summary>Prefiero dejar un mensaje aquí</summary>
          <form action="<?= base() ?>enviar" method="post" novalidate>
            <p><label for="f-nombre">Nombre</label><input id="f-nombre" name="nombre" required maxlength="80" autocomplete="name"></p>
            <p><label for="f-contacto">Correo o teléfono</label><input id="f-contacto" name="contacto" required maxlength="120" autocomplete="email"></p>
            <p><label for="f-mensaje">Qué necesitas</label><textarea id="f-mensaje" name="mensaje" rows="4" required maxlength="2000"></textarea></p>
            <p class="trampa" aria-hidden="true"><label for="f-web">No llenes este campo</label><input id="f-web" name="web" tabindex="-1" autocomplete="off"></p>
            <div data-turnstile></div>
            <p><button class="boton boton--tinta" type="submit">Enviar mensaje</button></p>
            <p class="correo__estado" role="status" data-estado></p>
          </form>
        </details>
        <?php endif; ?>
      </div>
      <div class="mapa"><iframe src="<?= e($s['mapa_embed']) ?>" title="Mapa de Contexaz en Azogues" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe><p><a class="enlace" href="<?= e($s['mapa']) ?>" target="_blank" rel="noopener">Cómo llegar</a></p></div>
    </div>
  </div>
</section>
