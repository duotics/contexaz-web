<?php
/** Copiar a config.php (no se versiona). Sin las dos claves de Turnstile, el formulario no se muestra. */
return [
    'turnstile_sitio' => '',
    'turnstile_secreta' => '',
    // Buzón que recibe los mensajes. Vacío = el correo de data/sitio.json
    'correo_destino' => '',
    // Remitente del mismo dominio, para que el correo no caiga en spam
    'correo_remitente' => 'web@contexaz.net',
    // Solo fuera de producción (demo): dirección completa del sitio. Con ella los enlaces apuntan ahí y nada se indexa.
    'url' => '',
];
