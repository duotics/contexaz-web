<?php
/** Entrada única: portada, páginas por línea, sitemap.xml, llms.txt y envío del formulario. */
declare(strict_types=1);
require __DIR__ . '/app/nucleo.php';

$ruta = pedida();
$s = dato('sitio');

if ($ruta === 'sitemap.xml') {
    header('Content-Type: application/xml; charset=utf-8');
    $dia = fn (string ...$f) => date('Y-m-d', max(array_map(fn ($x) => (int) filemtime(__DIR__ . "/data/$x.json"), $f)));
    echo '<?xml version="1.0" encoding="UTF-8"?>', "\n", '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', "\n";
    echo '<url><loc>', e($s['url']), '</loc><lastmod>', $dia('portada', 'lineas', 'sitio'), "</lastmod></url>\n";
    foreach (dato('lineas') as $l) {
        echo '<url><loc>', e($s['url'] . $l['id']), '/</loc><lastmod>', $dia('lineas'), "</lastmod></url>\n";
    }
    echo '</urlset>';
    exit;
}
if ($ruta === 'llms.txt') {
    header('Content-Type: text/plain; charset=utf-8');
    require __DIR__ . '/app/llms.php';
    exit;
}
if ($ruta === 'enviar') {
    require __DIR__ . '/app/enviar.php';
    exit;
}

$linea = $ruta === '' || $ruta === 'index.php' ? null : linea($ruta);
if ($ruta === 'index.php' || (($linea || $ruta === 'ordenar') && !str_ends_with((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/'))) {
    header('Location: ' . base() . ($linea || $ruta === 'ordenar' ? $ruta . '/' : ''), true, 301);
    exit;
}
$vista = $linea ? 'linea' : (['' => 'portada', 'ordenar' => 'ordenar'][$ruta] ?? 'error');
if ($vista === 'ordenar' || es_demo()) { // el armador completo no se enlaza ni se indexa; un demo, tampoco
    header('X-Robots-Tag: noindex, nofollow');
}
if ($vista === 'error') {
    http_response_code(404);
}
require __DIR__ . '/app/esquema.php';
require __DIR__ . '/plantillas/base.php';
