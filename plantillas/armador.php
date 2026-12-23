<?php
/** Panel del armador. $completo: false en la portada (3 pasos), true en /ordenar/ (5 pasos y lista de prendas). */
$op = function (string $n, string $v, string $t, bool $m = false) { ?><label class="op"><input type="radio" name="<?= $n ?>" value="<?= e($v) ?>"<?= $m ? ' checked' : '' ?>><span><?= e($t) ?></span></label><?php };
$pasos = $completo ? ['prenda' => 'Prenda', 'color' => 'Color', 'diseno' => 'Diseño', 'marca' => 'Tu marca', 'tallas' => 'Tallas'] : ['prenda' => 'Prenda', 'color' => 'Colores', 'pedido' => 'Pedido'];
?>
  <form class="panel" data-armador hidden>
    <div class="panel__pasos" role="tablist" aria-label="Pasos para armar tu uniforme"><?php $i = 0; foreach ($pasos as $k => $t): ?><button type="button" role="tab" id="tab-<?= $k ?>" aria-controls="paso-<?= $k ?>" aria-selected="<?= $i ? 'false' : 'true' ?>"<?= $i++ ? ' tabindex="-1"' : '' ?>><?= $t ?></button><?php endforeach; ?></div>
    <div class="panel__cuerpo">
      <div class="paso" role="tabpanel" id="paso-prenda" aria-labelledby="tab-prenda">
        <fieldset><legend>Prenda</legend><div class="ops"><?php foreach ($a['prendas'] as $x) { $op('prenda', $x['id'], $x['nombre']); } ?></div></fieldset>
        <fieldset data-grupo="manga"><legend>Mangas</legend><div class="ops"><?php foreach ($a['mangas'] as $k => $t) { $op('manga', $k, $t); } ?></div></fieldset>
        <?php if ($completo): ?><fieldset data-grupo="cuello"><legend>Cuello</legend><div class="ops"><?php foreach ($a['cuellos'] as $k => $t) { $op('cuello', $k, $t); } ?></div></fieldset><?php endif; ?>

        <fieldset><legend>Conjunto</legend><div class="ops"><?php foreach ($a['abajo'] as $k => $t) { $op('abajo', $k, $t); } ?></div></fieldset>
        <p class="nota">¿Buscas otra prenda? <a href="<?= e(whatsapp('Hola, Contexaz. Busco una prenda que no está en el armador: ')) ?>" target="_blank" rel="noopener">Consúltala con un asesor</a>.</p>
      </div>
      <div class="paso" role="tabpanel" id="paso-color" aria-labelledby="tab-color" hidden>
        <fieldset><legend>Qué parte</legend><div class="ops ops--zonas"><?php $i = 0; foreach ($a['zonas'] as $k => $t): ?><label class="op op--zona" data-zona="<?= $k ?>"><input type="radio" name="zona" value="<?= $k ?>"<?= $i++ ? '' : ' checked' ?>><span><i></i><?= e($t) ?></span></label><?php endforeach; ?></div></fieldset>
        <fieldset><legend>Color</legend><div class="muestras"><?php foreach ($a['colores'] as [$h, $t]): ?><label class="muestra" title="<?= e($t) ?>"><input type="radio" name="color" value="<?= $h ?>"><span data-color="<?= $h ?>"><b class="oculto"><?= e($t) ?></b></span></label><?php endforeach; ?><label class="muestra muestra--libre" title="Otro color"><input type="color" name="libre" value="#ff5f00"><span aria-hidden="true">+</span><b class="oculto">Otro color</b></label></div></fieldset>
        <p class="nota">Los tonos de la tela pueden variar. Los confirmamos contigo.</p>
      </div>
<?php if ($completo): ?>
      <div class="paso" role="tabpanel" id="paso-diseno" aria-labelledby="tab-diseno" hidden>
        <fieldset><legend>Dibujo de la tela</legend><div class="ops"><?php foreach ($a['disenos'] as $k => $t) { $op('diseno', $k, $t); } ?></div></fieldset>
        <fieldset><legend>Seguridad</legend><div class="ops"><label class="op"><input type="checkbox" name="reflectivo" value="1"><span>Cintas reflectivas</span></label></div></fieldset>
        <p class="nota">El dibujo usa el color de «Detalles». ¿Tienes otro diseño? Cuéntanoslo en las observaciones.</p>
      </div>
      <div class="paso" role="tabpanel" id="paso-marca" aria-labelledby="tab-marca" hidden>
        <p class="campo"><label for="a-pecho">Texto en el pecho</label><input id="a-pecho" name="pecho" type="text" maxlength="20" autocomplete="off" placeholder="Tu empresa"></p>
        <p class="campo campo--archivo"><label for="a-logo">O prueba tu logo</label><input id="a-logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml"><button class="enlace" type="button" data-quitar hidden>Quitar logo</button><small>Se queda en tu equipo, no se sube a internet.</small></p>
        <fieldset data-grupo="lugar"><legend>Tamaño en el pecho</legend><div class="ops"><?php $op('lugar', 'lado', 'Pequeño, a un lado', true); $op('lugar', 'centro', 'Grande, al centro'); ?></div></fieldset>
        <p class="campo"><label for="a-espalda">Nombre o número en la espalda</label><input id="a-espalda" name="espalda" type="text" maxlength="12" autocomplete="off" placeholder="10"></p>
        <fieldset><legend>Técnica</legend><div class="ops"><?php foreach ($a['tecnicas'] as $k => $t) { $op('tecnica', $k, $t, $k === 'bordado'); } ?></div></fieldset>
      </div>
      <div class="paso" role="tabpanel" id="paso-tallas" aria-labelledby="tab-tallas" hidden>
        <p class="campo"><label for="a-cantidad">Cantidad total de esta prenda</label><input id="a-cantidad" name="cantidad" type="text" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="20"></p>
        <fieldset><legend>Cómo repartes las tallas</legend><div class="ops"><?php foreach ($a['modos'] as $k => $t) { $op('modo', $k, $t, $k === 'pendiente'); } ?></div></fieldset>
        <div data-grupo-tallas hidden>
          <div class="tallas"><?php foreach ($a['tallas'] as $t): ?><label><?= $t ?><input type="text" inputmode="numeric" maxlength="4" autocomplete="off" data-talla="<?= $t ?>" placeholder="0"></label><?php endforeach; ?></div>
          <div data-otras></div><p><button class="enlace" type="button" data-mas-talla>Agregar otra talla</button></p>
        </div>
        <div data-grupo-personas hidden><div data-personas></div><datalist id="tallas-lista"><?php foreach ($a['tallas'] as $t): ?><option value="<?= $t ?>"><?php endforeach; ?></datalist><p><button class="enlace" type="button" data-mas-persona>Agregar otra persona</button></p></div>
        <p class="conciliar" data-conciliar role="status" hidden></p>
        <p class="campo"><label for="a-tela">Tela o material</label><input id="a-tela" name="tela" type="text" maxlength="60" autocomplete="off" placeholder="Si no sabes, déjalo en blanco"></p>
        <p class="campo"><label for="a-nota">Observaciones de esta prenda</label><input id="a-nota" name="nota" type="text" maxlength="160" autocomplete="off"></p>
      </div>
<?php else: ?>
      <div class="paso" role="tabpanel" id="paso-pedido" aria-labelledby="tab-pedido" hidden>
        <p class="campo"><label for="a-cantidad">¿Cuántos necesitas, más o menos?</label><input id="a-cantidad" name="cantidad" type="text" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="20"></p>
        <p class="campo"><label for="a-pecho">Texto en el pecho</label><input id="a-pecho" name="pecho" type="text" maxlength="20" autocomplete="off" placeholder="Tu empresa (opcional)"></p>
        <p class="campo campo--archivo"><label for="a-logo">O prueba tu logo</label><input id="a-logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml"><button class="enlace" type="button" data-quitar hidden>Quitar logo</button><small>Se queda en tu equipo, no se sube a internet.</small></p>
        <p class="campo"><label for="a-nota">¿Algo más?</label><input id="a-nota" name="nota" type="text" maxlength="160" autocomplete="off" placeholder="Fecha, tallas, tela, otra prenda…"></p>
        <p class="nota">Un asesor sigue contigo por WhatsApp y define tallas, tela, diseño y precio. No es un pedido en firme.</p>
        <div class="globo"><p data-globo aria-live="polite"></p></div>
      </div>
<?php endif; ?>
    </div>
    <div class="panel__pie">
      <button class="boton boton--tinta" type="button" data-siguiente>Siguiente<?= icono('flecha') ?></button>
<?php if ($completo): ?>
      <button class="boton boton--claro" type="button" data-imagen data-final hidden>Guardar imagen</button>
      <button class="boton boton--naranja" type="button" data-agregar data-final hidden>Agregar al pedido</button>
<?php else: ?>
      <a class="boton boton--naranja" data-enviar data-final href="<?= e(whatsapp()) ?>" target="_blank" rel="noopener" hidden><?= icono('wa') ?>Enviar por WhatsApp</a>
<?php endif; ?>
    </div>
  </form>
