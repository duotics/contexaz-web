<?php
/** Recibe el formulario de contacto: Turnstile, campo trampa, límite por IP y correo al buzón de Contexaz. */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$fin = function (int $codigo, string $mensaje): never {
    http_response_code($codigo);
    echo json_encode(['ok' => $codigo === 200, 'mensaje' => $mensaje], JSON_UNESCAPED_UNICODE);
    exit;
};
$falla = 'No se pudo enviar. Escríbenos por WhatsApp al ' . dato('sitio')['whatsapp']['visible'] . '.';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    $fin(405, 'Usa el formulario de la página.');
}
if (config('turnstile_sitio') === '' || config('turnstile_secreta') === '') {
    $fin(503, $falla);
}
$campo = fn (string $n, int $max): string => is_string($_POST[$n] ?? null) ? mb_substr(trim((string) preg_replace('/[^\P{C}\n]/u', '', $_POST[$n])), 0, $max) : '';
if ($campo('web', 200) !== '') { // campo trampa: solo lo llenan los robots
    $fin(200, 'Gracias. Te respondemos pronto.');
}
$nombre = str_replace("\n", ' ', $campo('nombre', 80));
$contacto = str_replace("\n", ' ', $campo('contacto', 120));
$mensaje = $campo('mensaje', 2000);
$esCorreo = filter_var($contacto, FILTER_VALIDATE_EMAIL) !== false;
if (mb_strlen($nombre) < 2) {
    $fin(422, 'Escribe tu nombre.');
}
if (!$esCorreo && strlen((string) preg_replace('/\D/', '', $contacto)) < 7) {
    $fin(422, 'Escribe un correo o un teléfono válido para responderte.');
}
if (mb_strlen($mensaje) < 5) {
    $fin(422, 'Cuéntanos qué necesitas.');
}

// Máximo 5 envíos por IP cada hora. Se guarda un resumen, no la IP.
$ip = $_SERVER['REMOTE_ADDR'] ?? '';
$marca = sys_get_temp_dir() . '/contexaz-' . substr(hash_hmac('sha256', $ip, config('turnstile_secreta')), 0, 24);
$veces = array_filter(array_map('intval', @file($marca) ?: []), fn ($t) => $t > time() - 3600);
if (count($veces) >= 5) {
    $fin(429, 'Recibimos varios mensajes tuyos. Escríbenos por WhatsApp y te atendemos antes.');
}

$ctx = stream_context_create(['http' => ['method' => 'POST', 'timeout' => 8, 'header' => 'Content-Type: application/x-www-form-urlencoded',
    'content' => http_build_query(['secret' => config('turnstile_secreta'), 'response' => $campo('cf-turnstile-response', 2048), 'remoteip' => $ip])]]);
$r = json_decode((string) @file_get_contents('https://challenges.cloudflare.com/turnstile/v0/siteverify', false, $ctx), true);
if (($r['success'] ?? false) !== true) {
    $fin(403, 'No pudimos comprobar que eres una persona. Inténtalo otra vez.');
}

$para = config('correo_destino') ?: dato('sitio')['correo'];
$asunto = mb_encode_mimeheader('Mensaje desde la web: ' . $nombre, 'UTF-8');
$cabeceras = ['From' => 'Web Contexaz <' . config('correo_remitente') . '>', 'Content-Type' => 'text/plain; charset=UTF-8', 'Content-Transfer-Encoding' => '8bit'];
if ($esCorreo) {
    $cabeceras['Reply-To'] = $contacto;
}
if (!@mail($para, $asunto, "Nombre: $nombre\nContacto: $contacto\n\n$mensaje\n", $cabeceras)) {
    error_log('Contexaz: mail() falló');
    $fin(500, $falla);
}
@file_put_contents($marca, implode("\n", [...$veces, time()]), LOCK_EX);
$fin(200, 'Gracias. Te respondemos pronto.');
