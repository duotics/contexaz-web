<?php $l = $linea; ?>
<section class="ficha" id="inicio">
  <div class="ficha__texto">
    <nav class="migas" aria-label="Ruta"><a href="<?= base() ?>">Inicio</a><span aria-hidden="true">/</span><span><?= e($l['nombre']) ?></span></nav>
    <h1><?= e($l['nombre']) ?> <span><?= e($l['hecho'] ?? 'hechos') ?> en Azogues</span></h1>
    <p class="grande"><?= e($l['entrada']) ?></p>
    <p class="acciones"><a class="boton boton--tono" href="<?= base() ?>?u=<?= e($l['diseno']) ?>#armar">Armar el mío<?= icono('flecha') ?></a><a class="enlace" href="<?= e(whatsapp('Hola, Contexaz. Quiero cotizar ' . mb_strtolower($l['nombre']) . '.')) ?>" target="_blank" rel="noopener">Cotizar por WhatsApp</a></p>
  </div>
  <div class="puesto ficha__puesto" data-puesto="linea"><img src="<?= recurso("assets/image/prendas/{$l['id']}.webp") ?>" width="900" height="1000" alt="<?= e($l['nombre']) ?>: ejemplo en 3D" fetchpriority="high"></div>
</section>
<section class="detalle">
  <div class="ancho detalle__rejilla">
    <div><h2>Qué prendas hacemos</h2><ul class="prendas"><?php foreach ($l['prendas'] as $x): ?><li><?= e($x) ?></li><?php endforeach; ?></ul></div>
    <div><h2>Lo que conviene saber</h2><?php foreach ($l['detalle'] as $x): ?><p><?= e($x) ?></p><?php endforeach; ?></div>
  </div>
</section>
<?php $preguntas = ['titulo' => 'Preguntas', 'lista' => $l['preguntas']]; include __DIR__ . '/preguntas.php'; ?>
<section class="otras" aria-labelledby="t-otras"><div class="ancho"><h2 id="t-otras">También hacemos</h2><ul><?php foreach (dato('lineas') as $x): if ($x['id'] !== $l['id']): ?><li><a class="l-<?= e($x['id']) ?>" href="<?= base() . e($x['id']) ?>/"><img src="<?= recurso("assets/image/prendas/{$x['id']}.webp") ?>" width="900" height="1000" alt="" loading="lazy"><span><?= e($x['nombre']) ?></span></a></li><?php endif; endforeach; ?></ul></div></section>
<?php include __DIR__ . '/contacto.php'; ?>
