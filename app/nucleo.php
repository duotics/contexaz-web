<?php
/** Contenido, rutas y ayudas de plantilla. Los textos viven en data/*.json. */
declare(strict_types=1);

const RAIZ = __DIR__ . '/..';

/** Lee data/<nombre>.json una sola vez por petición. */
function dato(string $nombre): array
{
    static $cache = [];
    if (!isset($cache[$nombre])) {
        $json = @file_get_contents(RAIZ . "/data/$nombre.json");
        $cache[$nombre] = is_string($json) ? (json_decode($json, true) ?? []) : [];
        if (!$cache[$nombre]) {
            error_log("Contexaz: no se pudo leer data/$nombre.json");
        }
        if ($nombre === 'sitio' && es_demo()) {
            $cache[$nombre]['url'] = rtrim(config('url'), '/') . '/';
        }
    }
    return $cache[$nombre];
}

/** config.php no se versiona: ahí van las claves de Turnstile. Sin él, el formulario no se muestra. */
function config(string $clave): string
{
    static $c = null;
    $c ??= is_file(RAIZ . '/config.php') ? (array) require RAIZ . '/config.php' : [];
    return (string) ($c[$clave] ?? '');
}

/** Fuera de producción, config.php lleva la dirección de ese sitio: los enlaces la usan y nada se indexa. */
function es_demo(): bool
{
    return config('url') !== '';
}

function e(?string $t): string
{
    return htmlspecialchars((string) $t, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** Carpeta donde vive el sitio: '/' en producción, '/contexaz-web/' en local. */
function base(): string
{
    static $b = null;
    return $b ??= rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/') . '/';
}

/** Recurso con ?v= por fecha, para que la caché larga no tape los cambios. */
function recurso(string $ruta): string
{
    return base() . $ruta . '?v=' . dechex((int) @filemtime(RAIZ . '/' . $ruta));
}

function whatsapp(string $mensaje = 'Hola, Contexaz. Quiero cotizar uniformes.'): string
{
    return 'https://wa.me/' . dato('sitio')['whatsapp']['numero'] . '?text=' . rawurlencode($mensaje);
}

/** Dirección pedida sin la carpeta base ni parámetros: '' es la portada. */
function pedida(): string
{
    $r = rawurldecode((string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH));
    if (str_starts_with($r, base())) {
        $r = substr($r, strlen(base()));
    }
    return trim($r, '/');
}

function linea(string $id): ?array
{
    foreach (dato('lineas') as $l) {
        if ($l['id'] === $id) {
            return $l;
        }
    }
    return null;
}

function logo(string $clase = ''): string
{
    $l = dato('logo');
    return '<svg class="logo ' . e($clase) . '" viewBox="6 4 268 83" role="img" aria-label="Contexaz"><path class="logo__letras" fill-rule="evenodd" d="' . $l['negro'] . '"/><path class="logo__hilo" d="' . $l['naranja'] . '"/></svg>';
}

function icono(string $n): string
{
    $d = [
        'wa' => '<path d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7c-1.5 0-2.9-.4-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.600 6.600 0 0 1-3.300-2.900c-.2-.4.2-.4.7-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.7.3-.200.300-.9.9-.9 2.200s.9 2.500 1.100 2.700c.1.200 1.900 2.900 4.600 4 1.700.7 2.400.8 3.200.7.5-.1 1.500-.600 1.700-1.200.200-.600.200-1.100.1-1.200 0-.1-.200-.200-.400-.300Z"/>',
        'flecha' => '<path d="M5 12h13M12.500 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>',
        'pausa' => '<path class="i-pausa" d="M8 5.500h2.800v13H8zM13.200 5.500H16v13h-2.800z"/><path class="i-sigue" d="M8.500 5.500l9.500 6.500-9.500 6.500z"/>',
    ];
    return '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true">' . $d[$n] . '</svg>';
}
