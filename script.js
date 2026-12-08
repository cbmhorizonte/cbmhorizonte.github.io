/* CBM Horizonte · interacciones de la web (menú móvil, carruseles, cuenta atrás y visor de fotos) */
(function () {
  'use strict';

  /* ---------- Menú móvil ---------- */
  var toggle = document.querySelector('[data-menu-toggle]');
  var panel = document.querySelector('[data-menu]');
  if (toggle && panel) {
    var setMenu = function (open) {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    };
    toggle.addEventListener('click', function () { setMenu(panel.hidden); });
    panel.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
  }

  /* ---------- Carrusel (torneos / temporadas) ---------- */
  var track = document.querySelector('[data-track]');
  if (track) {
    var prevBtn = document.querySelector('[data-car-prev]');
    var nextBtn = document.querySelector('[data-car-next]');
    var idx = 0;
    var update = function () {
      var cards = track.children;
      if (!cards.length) return;
      var gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 0;
      var step = cards[0].getBoundingClientRect().width + gap;
      var visible = Math.max(1, Math.floor((track.parentElement.clientWidth + gap) / step));
      var max = Math.max(0, cards.length - visible);
      if (idx > max) idx = max;
      track.style.transform = 'translateX(' + (-idx * step) + 'px)';
      [[prevBtn, idx <= 0], [nextBtn, idx >= max]].forEach(function (p) {
        if (!p[0]) return;
        p[0].disabled = p[1];
        p[0].style.opacity = p[1] ? '0.35' : '1';
      });
    };
    if (prevBtn) prevBtn.addEventListener('click', function () { idx = Math.max(0, idx - 1); update(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { idx += 1; update(); });
    window.addEventListener('resize', update);
    window.addEventListener('load', update);
    update();
  }

  /* ---------- Cuenta atrás al 28 de mayo ---------- */
  var cd = document.querySelectorAll('[data-cd]');
  if (cd.length) {
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var tick = function () {
      var now = new Date();
      var target = new Date(now.getFullYear(), 4, 28);
      if (now >= target) target = new Date(now.getFullYear() + 1, 4, 28);
      var left = Math.max(0, Math.floor((target - now) / 1000));
      var v = {};
      v.d = Math.floor(left / 86400); left -= v.d * 86400;
      v.h = Math.floor(left / 3600); left -= v.h * 3600;
      v.m = Math.floor(left / 60); v.s = left - v.m * 60;
      cd.forEach(function (el) {
        var k = el.getAttribute('data-cd');
        el.textContent = k === 'd' ? String(v.d) : pad(v[k]);
      });
      var timer = document.querySelector('[role=timer]');
      if (timer) timer.setAttribute('aria-label', 'Faltan ' + v.d + ' días, ' + v.h + ' horas y ' + v.m + ' minutos para el inicio de temporada');
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Visor de fotos ---------- */
  var lbx = document.querySelector('[data-lightbox]');
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-lb]'));
  if (lbx && items.length) {
    var img = lbx.querySelector('[data-lb-img]');
    var count = lbx.querySelector('[data-lb-count]');
    var name = lbx.querySelector('[data-lb-name]');
    var cur = -1, lastFocus = null;
    var show = function (i) {
      cur = (i + items.length) % items.length;
      var it = items[cur], src = it.querySelector('img');
      img.src = src.getAttribute('src');
      img.alt = src.getAttribute('alt') || '';
      if (count) count.textContent = (cur + 1) + ' / ' + items.length;
      if (name) name.textContent = it.getAttribute('data-name') || '';
    };
    var open = function (i) {
      lastFocus = document.activeElement;
      show(i);
      lbx.hidden = false;
      document.body.style.overflow = 'hidden';
      var c = lbx.querySelector('[data-lb-close]'); if (c) c.focus();
    };
    var close = function () {
      lbx.hidden = true; cur = -1;
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };
    items.forEach(function (it, i) { it.addEventListener('click', function () { open(i); }); });
    lbx.querySelector('[data-lb-close]').addEventListener('click', close);
    lbx.querySelector('[data-lb-prev]').addEventListener('click', function () { show(cur - 1); });
    lbx.querySelector('[data-lb-next]').addEventListener('click', function () { show(cur + 1); });
    lbx.addEventListener('click', function (e) { if (e.target === lbx) close(); });
    document.addEventListener('keydown', function (e) {
      if (lbx.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(cur - 1);
      else if (e.key === 'ArrowRight') show(cur + 1);
    });
  }
})();
