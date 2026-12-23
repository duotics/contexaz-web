<?php
/** Datos estructurados (schema.org) armados con el mismo contenido que se ve en la página. */
declare(strict_types=1);

function esquema(?array $l): string
{
    $s = dato('sitio');
    $u = $s['url'];
    $preguntas = $l ? $l['preguntas'] : dato('portada')['preguntas']['lista'];
    $aqui = $l ? $u . $l['id'] . '/' : $u;
    $grafo = [[
        '@type' => ['LocalBusiness', 'ClothingStore'], '@id' => $u . '#empresa', 'name' => 'Contexaz', 'alternateName' => ['CONTEXAZ', 'Confecciones Textiles Azogues'],
        'slogan' => $s['eslogan'], 'description' => 'Fábrica de confección textil en Azogues, Ecuador: uniformes escolares, deportivos, corporativos y médicos, ropa de trabajo, uniformes de cocina, bordado y sublimado.',
        'url' => $u, 'logo' => $u . 'assets/image/logo-contexaz.svg', 'image' => $u . 'assets/image/og-contexaz.jpg', 'telephone' => $s['telefono']['numero'], 'email' => $s['correo'],
        'contactPoint' => ['@type' => 'ContactPoint', 'contactType' => 'Ventas', 'telephone' => '+' . $s['whatsapp']['numero'], 'url' => 'https://wa.me/' . $s['whatsapp']['numero'], 'availableLanguage' => 'es'],
        'address' => ['@type' => 'PostalAddress', 'streetAddress' => $s['direccion']['calle'], 'addressLocality' => $s['direccion']['ciudad'], 'addressRegion' => $s['direccion']['provincia'], 'addressCountry' => 'EC'],
        'geo' => ['@type' => 'GeoCoordinates', 'latitude' => $s['geo']['lat'], 'longitude' => $s['geo']['lng']], 'hasMap' => $s['mapa'],
        'areaServed' => [['@type' => 'City', 'name' => 'Azogues'], ['@type' => 'State', 'name' => 'Cañar'], ['@type' => 'Country', 'name' => 'Ecuador']],
        'knowsAbout' => ['Confección textil', 'Uniformes', 'Bordado computarizado', 'Sublimado textil'],
        'hasOfferCatalog' => ['@type' => 'OfferCatalog', 'name' => 'Uniformes y prendas', 'itemListElement' => array_map(fn ($x) => ['@type' => 'Offer', 'itemOffered' => ['@type' => 'Service', 'name' => $x['nombre'], 'description' => $x['texto'], 'url' => $u . $x['id'] . '/']], dato('lineas'))],
        'sameAs' => [$s['facebook'], $s['instagram'], $s['mapa']],
    ],
    ['@type' => 'WebSite', '@id' => $u . '#sitio', 'url' => $u, 'name' => 'Contexaz', 'inLanguage' => 'es-EC', 'publisher' => ['@id' => $u . '#empresa']],
    ['@type' => ['WebPage', 'FAQPage'], '@id' => $aqui . '#pagina', 'url' => $aqui, 'name' => ($l ?? $s)['titulo'], 'description' => ($l ?? $s)['descripcion'], 'inLanguage' => 'es-EC', 'dateModified' => date('Y-m-d', max(array_map(fn ($x) => (int) filemtime(RAIZ . "/data/$x.json"), ['portada', 'lineas', 'sitio']))), 'isPartOf' => ['@id' => $u . '#sitio'], 'about' => ['@id' => $u . '#empresa'],
        'mainEntity' => array_map(fn ($q) => ['@type' => 'Question', 'name' => $q['p'], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $q['r']]], $preguntas)]];
    if ($l) {
        $grafo[] = ['@type' => 'Service', '@id' => $aqui . '#servicio', 'name' => $l['nombre'], 'serviceType' => 'Confección de ' . mb_strtolower($l['nombre']), 'description' => $l['entrada'], 'url' => $aqui, 'provider' => ['@id' => $u . '#empresa'], 'areaServed' => 'Ecuador'];
        $grafo[] = ['@type' => 'BreadcrumbList', 'itemListElement' => [['@type' => 'ListItem', 'position' => 1, 'name' => 'Inicio', 'item' => $u], ['@type' => 'ListItem', 'position' => 2, 'name' => $l['nombre'], 'item' => $aqui]]];
    }
    return json_encode(['@context' => 'https://schema.org', '@graph' => $grafo], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG);
}
