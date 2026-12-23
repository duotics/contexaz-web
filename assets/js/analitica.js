/*
 * Google Analytics 4 + evento contact_click (mismo esquema que las otras webs de DUOTICS).
 * Archivo propio y no inline: la CSP solo permite scripts de 'self' y googletagmanager.com.
 * El ID llega en data-ga4 desde data/sitio.json; sin ID no se carga nada.
 * gtag.js baja cuando la página terminó de cargar, para no competir con la figura ni con el LCP.
 */
(function () {
  var guion = document.currentScript;
  var id = guion && guion.dataset.ga4;
  if (!id || !/^G-[A-Z0-9]{6,12}$/.test(id)) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', id);

  function cargar() {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(s);
  }
  if (document.readyState === 'complete') cargar();
  else window.addEventListener('load', cargar, { once: true });

  // Clics de contacto: WhatsApp, teléfono, correo y mapa. Los eventos que pasan antes de que llegue
  // gtag.js quedan en dataLayer y se envían al cargar.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '', canal = '';
    if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(h)) canal = 'whatsapp';
    else if (/^tel:/i.test(h)) canal = 'phone';
    else if (/^mailto:/i.test(h)) canal = 'email';
    else if (/maps\.google|google\.[a-z.]+\/maps|goo\.gl\/maps|maps\.app\.goo\.gl/i.test(h)) canal = 'map';
    if (!canal) return;
    var zona = a.closest('section, header, nav, footer');
    var armado = a.hasAttribute('data-enviar');
    gtag('event', 'contact_click', {
      contact_channel: canal,
      is_booking: armado || /arma|cotiz|escrib/i.test(a.textContent) ? 'true' : 'false',
      link_location: zona ? (zona.id || zona.tagName.toLowerCase()) : 'page',
      contact_form: armado ? 'true' : 'false'
    });
  });
})();
