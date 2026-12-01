const WHATSAPP_NUMBER = "523318628246"; // Única fuente del número (formato internacional, sin +). Vacío = se ocultan los envíos por WhatsApp.

/* ==========================================================================
   Barra de Abogados Cisneros & Asociados — «El expediente que nunca duerme»
   Vanilla JS · un solo motor de scroll · cada módulo aislado con try/catch
   ========================================================================== */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function safe(nombre, fn) { try { fn(); } catch (e) { if (window.console) console.warn('[' + nombre + ']', e); } }
  function waLink(texto) {
    return WHATSAPP_NUMBER ? 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(texto) : '#contacto';
  }

  /* ---------- Motor de scroll único ---------- */
  var escenas = [];
  var pendiente = false;
  function frame() {
    pendiente = false;
    for (var i = 0; i < escenas.length; i++) { try { escenas[i](); } catch (e) { /* aislado */ } }
  }
  function pedirFrame() { if (!pendiente) { pendiente = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', pedirFrame, { passive: true });
  window.addEventListener('resize', pedirFrame);

  /* ---------- WhatsApp: enlaces y ocultamiento si no hay número ---------- */
  safe('whatsapp', function () {
    $$('[data-wa]').forEach(function (a) {
      if (!WHATSAPP_NUMBER) { a.hidden = true; return; }
      a.href = waLink(a.getAttribute('data-msg') || 'Hola, vengo de su página web.');
    });
    var tip = $('#waTip');
    if (tip && WHATSAPP_NUMBER) {
      setTimeout(function () { tip.classList.add('on'); }, 6000);
      setTimeout(function () { tip.classList.remove('on'); }, 12000);
    }
  });

  /* ---------- Cargador «Apertura de expediente» ---------- */
  var heroIniciado = false;
  function iniciarHero() {
    if (heroIniciado) return; heroIniciado = true;
    var h = $('#inicio'); if (h) h.classList.add('hero--on');
    pedirFrame();
  }
  safe('cargador', function () {
    var c = $('#cargador'), num = $('#cargaNum');
    if (!c) { iniciarHero(); return; }
    document.body.classList.add('cargando');
    var cerrado = false;
    function contar(now) {
      var p = clamp(now / 1500, 0, 1);
      if (num) num.textContent = String(Math.max(1, Math.round(p * 100))).padStart(3, '0');
      if (p < 1 && !cerrado) requestAnimationFrame(contar);
    }
    requestAnimationFrame(contar);
    function cerrar() {
      if (cerrado) return; cerrado = true;
      if (num) num.textContent = '100';
      c.classList.add('abre');
      setTimeout(function () {
        if (c.parentNode) c.parentNode.removeChild(c);
        document.body.classList.remove('cargando');
        iniciarHero();
      }, 600);
    }
    window.addEventListener('load', function () { setTimeout(cerrar, Math.max(0, 1400 - performance.now())); });
    if (document.readyState === 'complete') setTimeout(cerrar, Math.max(0, 1400 - performance.now()));
    setTimeout(cerrar, Math.max(0, 1700 - performance.now()));
  });
  setTimeout(iniciarHero, 2600);
  setTimeout(function () { document.body.classList.remove('cargando'); }, 2900);

  /* ---------- Header, progreso y menú ---------- */
  safe('header', function () {
    var header = $('#header'), bar = $('#progreso'), lastY = window.scrollY;
    escenas.push(function () {
      var y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.setProperty('--p', max > 0 ? clamp(y / max, 0, 1).toFixed(4) : 0);
      header.classList.toggle('vidrio', y > 40);
      if (y > 140 && y > lastY + 4 && !document.body.classList.contains('menu-abierto')) header.classList.add('oculto');
      else if (y < lastY - 4 || y < 140) header.classList.remove('oculto');
      lastY = y;
    });
    var burger = $('#burger'), menu = $('#menu');
    function setMenu(abierto) {
      burger.setAttribute('aria-expanded', abierto ? 'true' : 'false');
      burger.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
      menu.classList.toggle('abierto', abierto);
      menu.setAttribute('aria-hidden', abierto ? 'false' : 'true');
      document.body.classList.toggle('menu-abierto', abierto);
    }
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1024) setMenu(false); });
  });

  /* ---------- Enlace activo por sección ---------- */
  safe('nav-activa', function () {
    if (!('IntersectionObserver' in window)) return;
    var links = $$('.nav a');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('activo', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['areas', 'metodo', 'empresas', 'titular', 'preguntas', 'contacto'].forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  });

  /* ---------- Revelados (IO + respaldo por geometría) ---------- */
  var contadores = [];
  safe('revelados', function () {
    var rvs = $$('.rv');
    function revelar(el) {
      if (el.classList.contains('rv--ok')) return;
      el.classList.add('rv--ok');
      if (el.id === 'escudoW') el.classList.add('dibuja');
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { revelar(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
      rvs.forEach(function (el) { io.observe(el); });
    }
    function geo() {
      var vh = window.innerHeight;
      rvs.forEach(function (el) {
        if (!el.classList.contains('rv--ok') && el.getBoundingClientRect().top < vh * 0.95) revelar(el);
      });
    }
    escenas.push(geo);
    setTimeout(geo, 2000);
    setTimeout(geo, 3500);
    window.addEventListener('load', geo);
    if (reduce) rvs.forEach(revelar);
  });

  /* ---------- Contadores tipo odómetro ---------- */
  safe('contadores', function () {
    var els = $$('.cont strong[data-to]');
    var estado = els.map(function () { return false; });
    function animar(el) {
      var fin = parseInt(el.getAttribute('data-to'), 10), t0 = performance.now(), dur = 1600;
      function paso(now) {
        var t = clamp((now - t0) / dur, 0, 1);
        var e = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        el.textContent = String(Math.round(fin * e));
        if (t < 1) requestAnimationFrame(paso);
      }
      requestAnimationFrame(paso);
    }
    if (!reduce) els.forEach(function (el) { el.textContent = '0'; });
    escenas.push(function () {
      var vh = window.innerHeight;
      els.forEach(function (el, i) {
        if (estado[i]) return;
        var r = el.getBoundingClientRect();
        if (r.top < vh * 0.92 && r.bottom > 0) { estado[i] = true; if (reduce) el.textContent = el.getAttribute('data-to'); else animar(el); }
      });
    });
    setTimeout(function () {
      els.forEach(function (el, i) { if (!estado[i] && el.getBoundingClientRect().top < window.innerHeight) { estado[i] = true; animar(el); } });
    }, 2200);
  });

  /* ---------- Polvo dorado (canvas) ---------- */
  safe('polvo', function () {
    var cv = $('#polvo'), hero = $('#inicio');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, parts = [], visible = true, raf = 0;
    var mouse = { x: -999, y: -999 };
    var N = window.innerWidth < 768 ? 70 : 150;
    function crear(inicial) {
      return {
        x: Math.random() * W, y: inicial ? Math.random() * H : H + 10,
        r: 0.6 + Math.random() * 1.6, vy: -(0.12 + Math.random() * 0.33),
        ph: Math.random() * 6.28, sp: 0.004 + Math.random() * 0.016, a: 0.15 + Math.random() * 0.75
      };
    }
    function medir() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!parts.length) for (var i = 0; i < N; i++) parts.push(crear(true));
    }
    function dibujar(mover) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (mover) {
          p.ph += p.sp; p.y += p.vy; p.x += Math.sin(p.ph) * 0.35;
          var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
          if (d2 < 14400) { var d = Math.sqrt(d2) || 1, f = (120 - d) / 120; p.x += dx / d * f * 2.2; p.y += dy / d * f * 2.2; }
          if (p.y < -8) { parts[i] = crear(false); p = parts[i]; }
        }
        var al = p.a * (0.5 + 0.5 * Math.sin(p.ph * 3));
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(242,213,138,' + clamp(al, 0.08, 0.95).toFixed(3) + ')'; ctx.fill();
      }
    }
    function loop() {
      if (!visible || document.hidden) { raf = 0; return; }
      dibujar(true); raf = requestAnimationFrame(loop);
    }
    function arrancar() { if (!raf && !reduce) raf = requestAnimationFrame(loop); }
    medir();
    if (reduce) { dibujar(false); }
    window.addEventListener('resize', function () { medir(); if (reduce) dibujar(false); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) arrancar(); }, { threshold: 0 }).observe(hero);
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) arrancar(); });
    hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
    arrancar();
  });

  /* ---------- Hero: tilt 3D del emblema y spotlight ---------- */
  safe('tilt', function () {
    if (!hasHover || reduce) return;
    var hero = $('#inicio'), tilt = $('#tilt');
    var tx = 0, ty = 0, cx = 0, cy = 0, activo = false;
    function paso() {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      tilt.style.setProperty('--rx', cx.toFixed(2) + 'deg');
      tilt.style.setProperty('--ry', cy.toFixed(2) + 'deg');
      if (Math.abs(tx - cx) > 0.01 || Math.abs(ty - cy) > 0.01) requestAnimationFrame(paso); else activo = false;
    }
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      ty = nx * 16; tx = -ny * 16;
      hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
      if (!activo) { activo = true; requestAnimationFrame(paso); }
    });
    hero.addEventListener('pointerleave', function () { tx = ty = 0; if (!activo) { activo = true; requestAnimationFrame(paso); } });
  });

  /* ---------- Botones magnéticos ---------- */
  safe('magnetico', function () {
    if (!hasHover || reduce) return;
    $$('.btn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        var dx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 8, dy = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * 8;
        b.style.setProperty('--tx', clamp(dx, -8, 8).toFixed(1) + 'px');
        b.style.setProperty('--ty', clamp(dy, -8, 8).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', function () { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
    });
  });

  /* ---------- Manifiesto: la imagen se abre, texto palabra a palabra y balanza ---------- */
  safe('manifiesto', function () {
    var sec = $('#manifiesto'), foto = $('#fotoAbre'), parrafo = $('#manifP');
    if (!sec) return;
    var fija = $('.escena-fija', sec);
    var txt = parrafo.textContent.trim().replace(/\s+/g, ' ');
    parrafo.setAttribute('aria-label', txt);
    parrafo.textContent = '';
    var palabras = txt.split(' ').map(function (w, i, arr) {
      var s = document.createElement('span'); s.className = 'pal'; s.setAttribute('aria-hidden', 'true'); s.textContent = w;
      parrafo.appendChild(s); if (i < arr.length - 1) parrafo.appendChild(document.createTextNode(' '));
      return s;
    });
    var A = [169, 180, 207], B = [242, 213, 138];
    var bBrazo = $('#bBrazo'), cI1 = $('#cI1'), cI2 = $('#cI2'), cD1 = $('#cD1'), cD2 = $('#cD2');
    var pI = $('#bPlatoI'), pD = $('#bPlatoD'), halo = $('#bHalo'), sello = $('#selloEq');
    var R = 140, pB = 0, asentada = false, tAsiento = 0, visB = false, rafB = 0;

    if (reduce) {
      sec.style.height = 'auto'; fija.style.position = 'relative'; fija.style.height = 'auto'; fija.style.minHeight = '100svh';
    }
    function setLinea(l, x1, y1, x2, y2) { l.setAttribute('x1', x1.toFixed(2)); l.setAttribute('y1', y1.toFixed(2)); l.setAttribute('x2', x2.toFixed(2)); l.setAttribute('y2', y2.toFixed(2)); }
    function dibujarBalanza(t) {
      var q = Math.min(pB / 0.7, 1);
      var th = -16 * Math.exp(-3.2 * q) * Math.cos(7 * q);
      if (!reduce) th += 1.2 * Math.sin(t / 1000 * 1.1) * clamp((pB - 0.6) / 0.1, 0, 1);
      var a = th * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      var lx = 200 - R * c, ly = 70 - R * s, rx = 200 + R * c, ry = 70 + R * s;
      setLinea(bBrazo, lx, ly, rx, ry);
      setLinea(cI1, lx, ly, lx - 55, ly + 120); setLinea(cI2, lx, ly, lx + 55, ly + 120);
      setLinea(cD1, rx, ry, rx - 55, ry + 120); setLinea(cD2, rx, ry, rx + 55, ry + 120);
      pI.setAttribute('transform', 'translate(' + lx.toFixed(2) + ' ' + (ly + 120).toFixed(2) + ')');
      pD.setAttribute('transform', 'translate(' + rx.toFixed(2) + ' ' + (ry + 120).toFixed(2) + ')');
      if (pB >= 0.7 && !asentada) { asentada = true; tAsiento = t; sello.classList.add('on'); }
      else if (pB < 0.65 && asentada) { asentada = false; sello.classList.remove('on'); }
      if (asentada && !reduce) {
        var k = clamp((t - tAsiento) / 1000, 0, 1);
        halo.style.transform = 'scale(' + (0.6 + 0.8 * k).toFixed(3) + ')'; halo.style.opacity = (0.6 * (1 - k)).toFixed(3);
      } else { halo.style.opacity = '0'; }
    }
    function bucle(t) { if (!visB) { rafB = 0; return; } dibujarBalanza(t); rafB = requestAnimationFrame(bucle); }
    if ('IntersectionObserver' in window && !reduce) {
      new IntersectionObserver(function (es) { visB = es[0].isIntersecting; if (visB && !rafB) rafB = requestAnimationFrame(bucle); }).observe(sec);
    }
    escenas.push(function () {
      var r = sec.getBoundingClientRect(), total = sec.offsetHeight - window.innerHeight;
      var p = reduce ? 1 : clamp(total > 0 ? -r.top / total : 0, 0, 1);
      pB = p;
      var o = clamp((p - 0.05) / 0.8, 0, 1), e = 1 - Math.pow(1 - o, 3);
      if (foto) foto.style.clipPath = 'inset(' + (22 * (1 - e)).toFixed(2) + '% ' + (14 * (1 - e)).toFixed(2) + '% round ' + (28 * (1 - e)).toFixed(1) + 'px)';
      var wp = clamp((p - 0.1) / 0.7, 0, 1) * palabras.length;
      for (var i = 0; i < palabras.length; i++) {
        var t = clamp(wp - i, 0, 1), w = palabras[i];
        w.style.opacity = (0.22 + 0.78 * t).toFixed(3);
        w.style.color = 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ')';
      }
      if (!rafB) dibujarBalanza(performance.now());
    });
  });

  /* ---------- Guardia: dial, reloj en vivo ---------- */
  safe('guardia', function () {
    var g = $('#dTicks'), dial = $('#dial');
    if (!g || !dial) return;
    var NS = 'http://www.w3.org/2000/svg', ticks = [];
    for (var i = 0; i < 24; i++) {
      var a = i * 15 * Math.PI / 180, s = Math.sin(a), c = Math.cos(a);
      var l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', (200 + 148 * s).toFixed(2)); l.setAttribute('y1', (200 - 148 * c).toFixed(2));
      l.setAttribute('x2', (200 + 176 * s).toFixed(2)); l.setAttribute('y2', (200 - 176 * c).toFixed(2));
      if (reduce) l.setAttribute('class', 'on');
      g.appendChild(l); ticks.push(l);
    }
    if (!reduce) {
      escenas.push(function () {
        var r = dial.getBoundingClientRect(), vh = window.innerHeight;
        var p = clamp((vh - r.top) / (vh * 0.75), 0, 1), n = Math.round(p * 24);
        for (var k = 0; k < 24; k++) ticks[k].classList.toggle('on', k < n);
      });
    }
    var reloj = $('#reloj'), fmt;
    try { fmt = new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Mexico_City', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }); } catch (e) { fmt = null; }
    function hora() {
      if (!reloj) return;
      var d = new Date();
      reloj.textContent = fmt ? fmt.format(d) : d.toTimeString().slice(0, 8);
    }
    hora(); setInterval(hora, 1000);
  });

  /* ---------- Áreas: galería horizontal + coverflow 3D ---------- */
  safe('areas', function () {
    var sec = $('#areas'), pista = $('#pista'), nEl = $('#areasN'), barra = $('#areasBarra');
    if (!sec || !pista) return;
    var cards = $$('.tarjeta', pista), pin = false, maxX = 0, lefts = [];
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    function modo() {
      var quiere = window.innerWidth >= 1024 && window.matchMedia('(hover: hover)').matches && !reduce;
      if (quiere !== pin) {
        pin = quiere; sec.classList.toggle('areas--pin', pin);
        if (!pin) { pista.style.transform = ''; sec.style.height = ''; cards.forEach(function (c) { c.style.transform = ''; c.style.opacity = ''; }); }
      }
      if (pin) {
        pista.style.transform = '';
        var total = pista.scrollWidth;
        maxX = Math.max(0, total - window.innerWidth + window.innerWidth * 0.08);
        sec.style.height = Math.round(window.innerHeight + maxX) + 'px';
        lefts = cards.map(function (c) { return c.offsetLeft; });
      }
      pedirFrame();
    }
    modo();
    window.addEventListener('resize', modo);
    window.addEventListener('load', function () { modo(); setTimeout(modo, 800); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(modo);
    escenas.push(function () {
      if (!pin) return;
      var r = sec.getBoundingClientRect(), tot = sec.offsetHeight - window.innerHeight;
      var p = clamp(tot > 0 ? -r.top / tot : 0, 0, 1), x = -p * maxX, vw = window.innerWidth;
      pista.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      var mejor = 0, mejorD = 1e9;
      cards.forEach(function (c, i) {
        var cx = lefts[i] + c.offsetWidth / 2 + x, dx = cx - vw / 2;
        var rot = clamp(-dx / vw * 28, -24, 24), dist = Math.min(Math.abs(dx) / (vw * 0.5), 1);
        c.style.transform = 'perspective(1400px) rotateY(' + rot.toFixed(2) + 'deg) scale(' + (1 - 0.1 * dist).toFixed(3) + ')';
        c.style.opacity = (1 - 0.45 * dist).toFixed(3);
        if (Math.abs(dx) < mejorD) { mejorD = Math.abs(dx); mejor = i; }
      });
      if (nEl) nEl.textContent = pad(mejor + 1);
      if (barra) barra.style.setProperty('--ap', (0.11 + 0.89 * p).toFixed(3));
    });
    pista.addEventListener('scroll', function () {
      if (pin) return;
      var cx = pista.scrollLeft + pista.clientWidth / 2, mejor = 0, md = 1e9;
      cards.forEach(function (c, i) { var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - cx); if (d < md) { md = d; mejor = i; } });
      var max = pista.scrollWidth - pista.clientWidth;
      if (nEl) nEl.textContent = pad(mejor + 1);
      if (barra) barra.style.setProperty('--ap', (0.11 + 0.89 * (max > 0 ? pista.scrollLeft / max : 0)).toFixed(3));
    }, { passive: true });
  });

  /* ---------- Método: línea que se escribe ---------- */
  safe('metodo', function () {
    var ol = $('#folios'), fill = $('#lFill');
    if (!ol || !fill) return;
    var sellos = $$('.sello-n', ol), lis = $$('.folio', ol);
    escenas.push(function () {
      var r = ol.getBoundingClientRect(), h = ol.offsetHeight, vh = window.innerHeight;
      var tip = reduce ? h : clamp(vh * 0.6 - r.top, 0, h);
      fill.style.strokeDasharray = h;
      fill.style.strokeDashoffset = (h - tip).toFixed(1);
      lis.forEach(function (li, i) { sellos[i].classList.toggle('on', tip >= li.offsetTop + 40); });
    });
  });

  /* ---------- Empresas: pestañas accesibles + íconos del escudo ---------- */
  safe('empresas', function () {
    var tabs = $$('[role="tab"]'), paneles = $$('.panel'), iconos = $$('.ei');
    function activar(i, foco) {
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
      paneles.forEach(function (p, k) { p.hidden = k !== i; });
      iconos.forEach(function (ic, k) { ic.classList.toggle('on', k === i); });
      if (foco) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { activar(i, false); });
      t.addEventListener('keydown', function (e) {
        var L = tabs.length, n = null, k = e.key;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = (i + 1) % L;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') n = (i - 1 + L) % L;
        else if (k === 'Home') n = 0; else if (k === 'End') n = L - 1;
        if (n !== null) { e.preventDefault(); activar(n, true); }
      });
    });
  });

  /* ---------- Tarjeta de cédula 3D ---------- */
  safe('cedula', function () {
    var card = $('#cedula'), inner = $('#cedulaIn'), btn = $('#voltear');
    if (!card) return;
    var volteada = false, timer = 0;
    function voltear() {
      volteada = !volteada;
      inner.classList.add('girando'); clearTimeout(timer);
      timer = setTimeout(function () { inner.classList.remove('girando'); }, 950);
      inner.style.setProperty('--flip', volteada ? '180deg' : '0deg');
      card.setAttribute('aria-pressed', volteada ? 'true' : 'false');
    }
    card.addEventListener('click', voltear);
    card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); voltear(); } });
    if (btn) btn.addEventListener('click', voltear);
    if (hasHover && !reduce) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
        inner.style.setProperty('--ry', ((nx - 0.5) * 24).toFixed(2) + 'deg');
        inner.style.setProperty('--rx', ((0.5 - ny) * 24).toFixed(2) + 'deg');
        inner.style.setProperty('--gx', (nx * 100).toFixed(1) + '%'); inner.style.setProperty('--gy', (ny * 100).toFixed(1) + '%');
        inner.style.setProperty('--ha', (nx * 360).toFixed(0) + 'deg');
      });
      card.addEventListener('pointerleave', function () { inner.style.setProperty('--ry', '0deg'); inner.style.setProperty('--rx', '0deg'); });
    }
  });

  /* ---------- Por qué: tarjetas apiladas ---------- */
  safe('apila', function () {
    if (reduce) return;
    var cards = $$('.razon'); if (!cards.length) return;
    var tops = cards.map(function (c) { return parseFloat(getComputedStyle(c).top) || 88; });
    window.addEventListener('resize', function () { tops = cards.map(function (c) { return parseFloat(getComputedStyle(c).top) || 88; }); });
    escenas.push(function () {
      var vh = window.innerHeight;
      var s = cards.map(function (c, j) { return clamp(1 - (c.getBoundingClientRect().top - tops[j]) / (vh * 0.5), 0, 1); });
      cards.forEach(function (c, i) {
        var n = 0; for (var j = i + 1; j < cards.length; j++) n += s[j];
        c.style.transform = n > 0.001 ? 'perspective(1000px) rotateX(' + (-2 * n).toFixed(2) + 'deg) scale(' + (1 - 0.04 * n).toFixed(4) + ')' : '';
        c.style.filter = n > 0.001 ? 'brightness(' + (1 - 0.12 * n).toFixed(3) + ')' : '';
      });
    });
  });

  /* ---------- Triaje legal en 3 toques ---------- */
  safe('triaje', function () {
    var cont = $('#triaje'); if (!cont) return;
    var pasos = $$('.paso', cont), prog = $$('.triaje__prog i', cont);
    var tM = $('#tMateria'), tU = $('#tUrg'), tN = $('#tNombre'), tE = $('#tEnviar');
    var URG = { hoy: { show: 'para hoy', msg: 'es para hoy' }, semana: { show: 'para esta semana', msg: 'es para esta semana' }, previene: { show: 'preventiva', msg: 'es preventivo' } };
    var est = { materia: '', urg: '' };
    function ir(n) {
      pasos.forEach(function (p, i) { p.classList.toggle('on', i === n - 1); });
      prog.forEach(function (b, i) { b.classList.toggle('on', i < n); });
      var h = $('h3', pasos[n - 1]); if (h) h.focus({ preventScroll: true });
    }
    function mensaje() {
      var nombre = (tN.value || '').trim();
      var m = est.materia.indexOf('un tema') === 0 ? 'Mi asunto es un tema que aún no sé clasificar' : 'Mi asunto es de ' + est.materia;
      return (nombre ? 'Hola, soy ' + nombre + '. Vengo de su página web. ' : 'Hola, vengo de su página web. ') + m + ' y ' + URG[est.urg].msg + '. Me gustaría una consulta.';
    }
    function actualizar() {
      tM.textContent = est.materia.indexOf('un tema') === 0 ? 'una materia por definir' : est.materia;
      tU.textContent = est.urg ? URG[est.urg].show : '—';
      if (est.urg && est.materia) {
        if (WHATSAPP_NUMBER) tE.href = waLink(mensaje()); else tE.hidden = true;
      }
    }
    $$('.paso[data-paso="1"] button', cont).forEach(function (b) { b.addEventListener('click', function () { est.materia = b.getAttribute('data-v'); ir(2); }); });
    var claves = ['hoy', 'semana', 'previene'];
    $$('.paso[data-paso="2"] button', cont).forEach(function (b, i) { b.addEventListener('click', function () { est.urg = claves[i]; actualizar(); ir(3); }); });
    tN.addEventListener('input', actualizar);
    $('#tReset').addEventListener('click', function () { est = { materia: '', urg: '' }; tN.value = ''; ir(1); });
  });

  /* ---------- Preguntas frecuentes ---------- */
  safe('faq', function () {
    var items = $$('.ac');
    items.forEach(function (it) {
      var b = $('button', it);
      b.addEventListener('click', function () {
        var abrir = b.getAttribute('aria-expanded') !== 'true';
        items.forEach(function (o) { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); });
        if (abrir) { it.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
      });
    });
  });

  /* ---------- Formulario de contacto → WhatsApp ---------- */
  safe('formulario', function () {
    var f = $('#form'); if (!f) return;
    var n = $('#fNombre'), t = $('#fTel'), m = $('#fMateria'), msg = $('#fMsg'), ok = $('#fOk');
    var estado = $('#fEstado'), btn = $('#fEnviar'), alt = $('#fAlt');
    if (!WHATSAPP_NUMBER) { btn.hidden = true; alt.hidden = false; }
    function marcar(campo, error, txtId) {
      var cont = campo.closest('.campo'); if (cont) cont.classList.toggle('invalido', !!error);
      var s = document.getElementById(txtId); if (s) s.textContent = error || '';
      campo.setAttribute('aria-invalid', error ? 'true' : 'false');
      return !error;
    }
    function validar() {
      var a = marcar(n, n.value.trim().length < 2 ? 'Escriba su nombre.' : '', 'eNombre');
      var b = marcar(m, !m.value ? 'Elija el tipo de asunto.' : '', 'eMateria');
      var c = marcar(msg, msg.value.trim().length < 10 ? 'Cuéntenos brevemente su caso (mínimo 10 caracteres).' : '', 'eMsg');
      return a && b && c;
    }
    [n, m, msg].forEach(function (el) { el.addEventListener('input', function () { if (el.closest('.campo').classList.contains('invalido')) validar(); }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); estado.textContent = '';
      if (!validar()) { var p = f.querySelector('.invalido input, .invalido select, .invalido textarea'); if (p) p.focus(); return; }
      if (!ok.checked) { estado.textContent = 'Marque la autorización para que podamos contactarle por WhatsApp.'; return; }
      if (!WHATSAPP_NUMBER) return;
      var texto = 'Hola, soy ' + n.value.trim() + '. Mi asunto: ' + m.value + '. ' + msg.value.trim().replace(/[.\s]+$/, '') + '.' + (t.value.trim() ? ' Teléfono: ' + t.value.trim() + '.' : '');
      var w = window.open(waLink(texto), '_blank', 'noopener');
      if (!w) window.location.href = waLink(texto);
      estado.textContent = '¡Listo! Abrimos WhatsApp para usted.';
    });
  });

  /* ---------- Pie: relleno dorado y parallax del contacto ---------- */
  safe('pie-y-parallax', function () {
    var pie = $('#pie'), gig = $('#pieGig'), sec = $('#contacto'), par = $('#contactoPar');
    escenas.push(function () {
      var vh = window.innerHeight;
      if (pie && gig && !reduce) {
        var r = pie.getBoundingClientRect();
        gig.style.setProperty('--fy', (clamp((vh - r.top) / (r.height * 0.9), 0, 1) * 100).toFixed(1) + '%');
      }
      if (sec && par && !reduce) {
        var s = sec.getBoundingClientRect();
        if (s.bottom > 0 && s.top < vh) {
          var off = clamp((s.top + s.height / 2 - vh / 2) / (vh / 2 + s.height / 2), -1, 1);
          par.style.transform = 'translate3d(0,' + (off * -40).toFixed(1) + 'px,0)';
        }
      }
    });
  });

  /* ---------- Arranque ---------- */
  pedirFrame();
  window.addEventListener('load', function () { pedirFrame(); setTimeout(pedirFrame, 600); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(pedirFrame);
})();
