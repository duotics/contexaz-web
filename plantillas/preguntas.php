<section class="preguntas" id="preguntas" aria-labelledby="t-preguntas">
  <div class="ancho preguntas__rejilla">
    <h2 id="t-preguntas"><?= e($preguntas['titulo']) ?></h2>
    <div><?php foreach ($preguntas['lista'] as $i => $q): ?>
      <details<?= $i === 0 ? ' open' : '' ?>><summary><h3><?= e($q['p']) ?></h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14"/><path class="cruz" d="M19 5L5 19"/></svg></summary><p><?= e($q['r']) ?></p></details>
    <?php endforeach; ?></div>
  </div>
</section>
