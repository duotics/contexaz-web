<?php $s = dato('sitio'); $p = dato('portada'); $d = $s['direccion']; ?>
# Contexaz — Confecciones Textiles Azogues

> Fábrica de confección textil en Azogues, provincia del Cañar, Ecuador. Hace uniformes escolares, deportivos, corporativos y médicos, ropa de trabajo, uniformes de cocina y prendas personalizadas, con bordado computarizado y sublimado.

## Datos
- Dirección: <?= $d['calle'] ?>, <?= $d['ciudad'] ?>, <?= $d['provincia'] ?>, <?= $d['pais'] ?>

- WhatsApp: +<?= $s['whatsapp']['numero'] ?>

- Teléfono: <?= $s['telefono']['visible'] ?>

- Correo: <?= $s['correo'] ?>

- Facebook: <?= $s['facebook'] ?>

- Instagram: <?= $s['instagram'] ?>


## Qué fabrica
<?php foreach (dato('lineas') as $l): ?>
- [<?= $l['nombre'] ?>](<?= $s['url'] . $l['id'] ?>/): <?= $l['texto'] ?>

<?php endforeach; ?>

## Cómo se pide
<?php foreach ($p['proceso']['pasos'] as $i => $x): ?>
<?= $i + 1 ?>. <?= $x['titulo'] ?>: <?= $x['texto'] ?>

<?php endforeach; ?>
- [Armar un uniforme en 3D y pedir cotización](<?= $s['url'] ?>#armar)

## Preguntas frecuentes
<?php foreach ($p['preguntas']['lista'] as $q): ?>
- <?= $q['p'] ?> <?= $q['r'] ?>

<?php endforeach; ?>
