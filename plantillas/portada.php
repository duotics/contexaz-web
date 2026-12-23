<?php $p = dato('portada'); $lineas = dato('lineas'); $a = dato('armador'); $completo = false; $foto = fn (string $id) => recurso("assets/image/prendas/$id.webp"); ?>
<section class="inicio" id="inicio">
  <h1 class="inicio__titulo"><span class="atras"><?= e($p['inicio']['titulo'][0]) ?></span> <span class="delante"><?= e($p['inicio']['titulo'][1]) ?></span></h1>
  <div class="puesto inicio__puesto" data-puesto="inicio"><img src="<?= $foto('inicio') ?>" width="900" height="1000" alt="Polo turquesa con cuello blanco y franjas en el pecho: ejemplo de uniforme en 3D" fetchpriority="high"></div>
  <div class="inicio__pie">
    <p><?= e($p['inicio']['texto']) ?></p>
    <p class="acciones"><a class="boton boton--naranja" href="#armar"><?= e($p['inicio']['boton']) ?><?= icono('flecha') ?></a><a class="enlace" href="<?= e(whatsapp()) ?>" target="_blank" rel="noopener"><?= e($p['inicio']['boton2']) ?></a></p>
  </div>
</section>

<section class="lineas" id="lineas" data-lineas aria-labelledby="t-lineas">
  <div class="lineas__escenario">
    <h2 class="lineas__titulo" id="t-lineas"><?= e($p['lineas']['titulo']) ?></h2>
    <div class="lineas__textos">
    <?php foreach ($lineas as $i => $l): ?>
      <article class="linea l-<?= e($l['id']) ?>" data-linea="<?= $i ?>">
        <div class="linea__foto"><img src="<?= $foto($l['id']) ?>" width="900" height="1000" alt="<?= e($l['nombre']) ?>: ejemplo en 3D" loading="lazy"></div>
        <div class="linea__texto">
          <h3><?= e($l['nombre']) ?></h3>
          <p class="linea__frase"><?= e($l['frase']) ?></p>
          <p><?= e($l['texto']) ?></p>
          <p class="acciones"><a class="boton boton--tono" href="?u=<?= e($l['diseno']) ?>#armar" data-cargar="<?= $i ?>">Armar este<?= icono('flecha') ?></a><a class="enlace" href="<?= e($l['id']) ?>/">Ver <?= e(mb_strtolower($l['nombre'])) ?></a></p>
        </div>
      </article>
    <?php endforeach; ?>
    </div>
    <div class="puesto lineas__puesto" data-puesto="lineas"></div>
    <ol class="lineas__indice" data-indice aria-label="Ir a una línea"><?php foreach ($lineas as $i => $l): ?><li><button type="button" data-ir="<?= $i ?>"><?= e($l['corto']) ?></button></li><?php endforeach; ?></ol>
  </div>
</section>

<section class="armar" id="armar" aria-labelledby="t-armar">
  <div class="armar__cabeza"><h2 id="t-armar"><?= e($a['titulo']) ?></h2><p><?= e($a['texto']) ?></p></div>
  <div class="puesto armar__puesto" data-puesto="armar"><img src="<?= $foto('armar') ?>" width="900" height="1000" alt="" loading="lazy"><p class="armar__pista" data-pista hidden>Arrastra para girar</p></div>
  <noscript><p class="armar__sin"><a class="boton boton--tinta" href="<?= e(whatsapp()) ?>">Pide tu cotización por WhatsApp</a></p></noscript>
  <?php include __DIR__ . '/armador.php'; ?>
</section>

<section class="bordado" id="bordado" aria-labelledby="t-bordado" data-bordado>
  <div class="ancho">
    <h2 id="t-bordado"><?= e($p['bordado']['titulo']) ?></h2>
    <div class="bordado__marco"><canvas class="bordado__tela" aria-hidden="true"></canvas></div>
    <div class="bordado__pie">
      <p><?= e($p['bordado']['texto']) ?></p>
      <p class="bordado__campo" hidden><label for="nombre-bordado"><?= e($p['bordado']['campo']) ?></label><input id="nombre-bordado" type="text" maxlength="16" value="<?= e($p['bordado']['ejemplo']) ?>" autocomplete="off" spellcheck="false"></p>
    </div>
  </div>
</section>

<section class="proceso" id="proceso" aria-labelledby="t-proceso" data-proceso>
  <div class="proceso__escenario ancho">
    <div class="proceso__cabeza"><h2 id="t-proceso"><?= e($p['proceso']['titulo']) ?></h2><p><?= e($p['proceso']['texto']) ?></p></div>
    <?php include __DIR__ . '/molde.svg.php'; ?>
    <ol class="pasos"><?php foreach ($p['proceso']['pasos'] as $x): ?><li><h3><?= e($x['titulo']) ?></h3><p><?= e($x['texto']) ?></p></li><?php endforeach; ?></ol>
  </div>
</section>

<section class="clientes" id="clientes" aria-labelledby="t-clientes">
  <div class="ancho">
    <h2 id="t-clientes"><?= e($p['clientes']['titulo']) ?></h2>
    <dl class="cifras"><?php foreach ($p['clientes']['cifras'] as $c): ?><div><dt><?= e($c['t']) ?></dt><dd>+<span data-cifra="<?= $c['n'] ?>"><?= $c['n'] >= 10000 ? number_format($c['n'], 0, ',', ' ') : $c['n'] ?></span></dd></div><?php endforeach; ?></dl>
    <ul class="escudos"><?php foreach ($p['clientes']['logos'] as [$f, $n]): ?><li><img src="<?= recurso("assets/image/clientes/$f.webp") ?>" width="150" height="150" alt="<?= e($n) ?>" loading="lazy"></li><?php endforeach; ?></ul>
  </div>
</section>

<?php $preguntas = $p['preguntas']; include __DIR__ . '/preguntas.php'; include __DIR__ . '/contacto.php'; ?>
