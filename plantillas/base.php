<?php
$meta = $linea ?? $s;
$canonica = $s['url'] . ($linea ? $linea['id'] . '/' : '');
$titulo = ['error' => 'Página no encontrada | Contexaz', 'ordenar' => 'Arma tu pedido | Contexaz'][$vista] ?? $meta['titulo'];
$inicio = $vista === 'portada' ? '' : base();
$turnstile = config('turnstile_sitio');
?>
<!DOCTYPE html>
<html lang="es-EC">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?= e($titulo) ?></title>
<?php if ($vista === 'error' || $vista === 'ordenar'): ?>
<meta name="robots" content="noindex, nofollow">
<?php else: ?>
<?php if (es_demo()): ?>
<meta name="robots" content="noindex, nofollow">
<?php endif; ?>
<meta name="description" content="<?= e($meta['descripcion']) ?>">
<link rel="canonical" href="<?= e($canonica) ?>">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_EC">
<meta property="og:site_name" content="Contexaz">
<meta property="og:url" content="<?= e($canonica) ?>">
<meta property="og:title" content="<?= e($titulo) ?>">
<meta property="og:description" content="<?= e($meta['descripcion']) ?>">
<meta property="og:image" content="<?= e($s['url']) ?>assets/image/og-contexaz.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Contexaz, fábrica de uniformes en Azogues, Ecuador">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json"><?= esquema($linea) ?></script>
<?php endif; ?>
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="<?= recurso('assets/favicon.svg') ?>" type="image/svg+xml">
<link rel="apple-touch-icon" href="<?= recurso('assets/image/icono-180.png') ?>">
<link rel="preload" href="<?= base() ?>assets/fonts/rubik-700.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="<?= recurso('assets/css/sitio.css') ?>">
<script src="<?= recurso('assets/js/arranque.js') ?>"></script>
<script type="module" src="<?= recurso('assets/js/sitio.js') ?>"></script>
<?php if (preg_match('/^G-[A-Z0-9]{6,12}$/', $s['ga4'])): ?>
<script src="<?= recurso('assets/js/analitica.js') ?>" data-ga4="<?= e($s['ga4']) ?>" defer></script>
<?php endif; ?>
</head>
<body class="v-<?= $vista ?><?= $linea ? ' l-' . e($linea['id']) : '' ?>">
<a class="saltar" href="#contenido">Saltar al contenido</a>
<canvas class="lienzo" id="lienzo" aria-hidden="true"></canvas>
<header class="cab" data-cab>
  <a class="cab__logo" href="<?= $inicio ?: '#contenido' ?>" aria-label="Contexaz, inicio"><?= logo() ?></a>
  <button class="cab__menu" type="button" data-menu aria-expanded="false" aria-controls="menu" hidden>Menú</button>
  <nav class="cab__nav" id="menu" aria-label="Principal">
    <a href="<?= $inicio ?>#lineas">Qué hacemos</a>
    <a href="<?= $inicio ?>#armar">Arma tu uniforme</a>
    <a href="<?= $inicio ?>#proceso">Cómo trabajamos</a>
    <a href="<?= $inicio ?>#clientes">Clientes</a>
    <a href="<?= $inicio ?>#contacto">Contacto</a>
  </nav>
  <button class="pausa" type="button" data-pausa aria-pressed="false" aria-label="Pausar animaciones" hidden><?= icono('pausa') ?></button>
  <a class="boton boton--chico cab__wa" href="<?= e(whatsapp()) ?>" target="_blank" rel="noopener"><?= icono('wa') ?><span>WhatsApp</span></a>
</header>
<main id="contenido">
<?php include __DIR__ . "/$vista.php"; ?>
</main>
<footer class="pie">
  <div class="ancho pie__fila">
    <?= logo('pie__logo') ?>
    <p class="pie__lema"><?= e($s['eslogan']) ?></p>
    <nav aria-label="Líneas de uniformes"><ul><?php foreach (dato('lineas') as $l): ?><li><a href="<?= base() . e($l['id']) ?>/"><?= e($l['nombre']) ?></a></li><?php endforeach; ?></ul></nav>
    <address><?= e($s['direccion']['calle']) ?><br><?= e($s['direccion']['ciudad'] . ', ' . $s['direccion']['pais']) ?><br><a href="tel:<?= e($s['telefono']['numero']) ?>"><?= e($s['telefono']['visible']) ?></a><br><a href="mailto:<?= e($s['correo']) ?>"><?= e($s['correo']) ?></a></address>
    <p class="pie__redes"><a href="<?= e($s['facebook']) ?>" target="_blank" rel="noopener">Facebook</a><a href="<?= e($s['instagram']) ?>" target="_blank" rel="noopener">Instagram</a></p>
  </div>
  <p class="ancho pie__fin">© <?= date('Y') ?> Contexaz. Sitio hecho por <a href="https://duotics.com/" target="_blank" rel="noopener">DUOTICS</a></p>
</footer>
<script type="application/json" id="datos"><?= json_encode([
    'base' => base(), 'url' => $s['url'], 'wa' => $s['whatsapp']['numero'], 'vista' => $vista, 'turnstile' => $turnstile,
    'motor' => recurso('assets/js/prenda.js'), 'armador' => recurso('assets/js/armador.js'), 'bordado' => recurso('assets/js/bordado.js'), 'pedido' => recurso('assets/js/pedido.js'), 'v' => '?v=' . dechex((int) @filemtime(RAIZ . '/assets/3d/corta.cx')),
    'armar' => dato('armador'), 'lineas' => array_map(fn ($l) => array_intersect_key($l, array_flip(['id', 'corto', 'diseno', 'pecho', 'espalda', 'giro'])), $linea ? [$linea] : dato('lineas')),
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) ?></script>
</body>
</html>
