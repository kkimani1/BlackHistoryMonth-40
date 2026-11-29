/* BHM@40 — interaction layer
   Scroll reveals, parallax, drag rails, counters and word-by-word headlines echo the
   movement of the previous ukbhm.org site; the navigation, look and feel are new. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

  /* ---------- Year ---------- */
  var yr = $('#footYear'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Word-by-word headline split ---------- */
  var wordIndex;
  function splitNode(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = doc.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(doc.createTextNode(' ')); return; }
          var w = doc.createElement('span'); w.className = 'w';
          var wi = doc.createElement('span'); wi.className = 'wi';
          wi.style.setProperty('--i', wordIndex++);
          wi.textContent = part; w.appendChild(wi); frag.appendChild(w);
        });
        node.replaceChild(frag, n);
      } else if (n.nodeType === 1) { splitNode(n); }
    });
  }
  $$('.split').forEach(function (el) {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    wordIndex = 0; splitNode(el);
    $$('.w', el).forEach(function (w) { w.setAttribute('aria-hidden', 'true'); });
  });

  /* ---------- Reveal on scroll ---------- */
  var revealEls = $$('.reveal, .img-reveal, .split');
  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Counters ---------- */
  var counters = $$('[data-count]');
  function runCounter(el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    var start = end > 1000 ? 1900 : 0;
    if (reduce) { el.textContent = end; return; }
    var dur = 1600, t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(start + (end - start) * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { c.textContent = c.getAttribute('data-count') > 1000 ? '1900' : '0'; cio.observe(c); });
  }

  /* ---------- Scroll: progress bar, header, parallax ---------- */
  var header = $('#header');
  var tribar = $('.tribar');
  var parallaxEls = $$('[data-parallax]');
  var lastY = window.scrollY, ticking = false;

  function onScroll() {
    var y = window.scrollY;
    var max = Math.max(1, doc.documentElement.scrollHeight - window.innerHeight);
    tribar.style.setProperty('--p', Math.min(1, y / max).toFixed(4));

    header.classList.toggle('is-scrolled', y > 40);
    var menuOpen = menu.classList.contains('is-open');
    if (!menuOpen) {
      if (y > 260 && y > lastY + 6) header.classList.add('is-hidden');
      else if (y < lastY - 6 || y <= 260) header.classList.remove('is-hidden');
    }
    lastY = y;

    if (!reduce) {
      var vh = window.innerHeight;
      parallaxEls.forEach(function (el) {
        var r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0.1;
        var center = r.top + r.height / 2 - vh / 2;
        var shift = Math.max(-70, Math.min(70, -center * speed));
        el.style.transform = 'translate3d(0,' + shift.toFixed(1) + 'px,0)';
      });
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);

  header.addEventListener('focusin', function () { header.classList.remove('is-hidden'); });

  /* ---------- Menu overlay ---------- */
  var menu = $('#menu');
  var openBtn = $('#menuOpen');
  var closeBtn = $('#menuClose');
  var previews = $$('#menuPreview img');
  var lastFocus = null;

  function showPreview(key) {
    previews.forEach(function (img) { img.classList.toggle('is-on', img.getAttribute('data-k') === key); });
  }
  function openMenu() {
    lastFocus = doc.activeElement;
    menu.classList.add('is-open');
    header.classList.remove('is-hidden');
    openBtn.setAttribute('aria-expanded', 'true');
    doc.body.classList.add('is-locked');
    showPreview('hero-torch-thames');
    setTimeout(function () { closeBtn.focus(); }, 60);
  }
  function closeMenu() {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open');
    openBtn.setAttribute('aria-expanded', 'false');
    doc.body.classList.remove('is-locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  openBtn.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', closeMenu);
  $$('#menuList a').forEach(function (a) {
    a.addEventListener('mouseenter', function () { showPreview(a.getAttribute('data-img')); });
    a.addEventListener('focus', function () { showPreview(a.getAttribute('data-img')); });
    a.addEventListener('click', function () { lastFocus = null; closeMenu(); });
  });
  $$('[data-close]', menu).forEach(function (a) { a.addEventListener('click', function () { lastFocus = null; closeMenu(); }); });

  doc.addEventListener('keydown', function (e) {
    if (menu.classList.contains('is-open')) {
      if (e.key === 'Escape') { closeMenu(); return; }
      if (e.key === 'Tab') {
        var f = $$('a[href], button', menu).filter(function (n) { return n.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
  });

  /* ---------- Active section highlighting ---------- */
  var spyLinks = {};
  $$('.nav-inline a').forEach(function (a) { spyLinks[a.getAttribute('data-spy')] = a; });
  var menuLinks = {};
  $$('#menuList a').forEach(function (a) { menuLinks[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id;
        Object.keys(spyLinks).forEach(function (k) { spyLinks[k].classList.toggle('is-active', k === id); });
        Object.keys(menuLinks).forEach(function (k) { menuLinks[k].classList.toggle('is-active', k === id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { sio.observe(s); });
  }

  /* ---------- Drag / swipe rails ---------- */
  $$('[data-rail]').forEach(function (rail) {
    var track = $('.rail__track', rail);
    var fill = $('.rail__bar i', rail);
    var prev = $('[data-dir="-1"]', rail);
    var next = $('[data-dir="1"]', rail);

    function update() {
      var sw = track.scrollWidth, cw = track.clientWidth;
      var max = sw - cw;
      var w = Math.min(100, (cw / sw) * 100);
      fill.style.width = w + '%';
      fill.style.left = (max > 0 ? (track.scrollLeft / max) * (100 - w) : 0) + '%';
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max - 2;
    }
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();

    [prev, next].forEach(function (b) {
      if (!b) return;
      b.addEventListener('click', function () {
        var dir = parseInt(b.getAttribute('data-dir'), 10);
        track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' });
      });
    });

    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { track.scrollBy({ left: 280, behavior: 'smooth' }); }
      if (e.key === 'ArrowLeft') { track.scrollBy({ left: -280, behavior: 'smooth' }); }
    });

    // mouse drag (touch uses native scrolling)
    var down = false, moved = false, startX = 0, startLeft = 0;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 5) { moved = true; track.classList.add('is-drag'); }
      if (moved) track.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return; down = false; track.classList.remove('is-drag');
    });
    track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });

  /* ---------- Card spotlight ---------- */
  $$('.card').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- Poster lightbox ---------- */
  var lb = $('#lightbox'), lbImg = $('#lightboxImg'), lbClose = $('#lightboxClose');
  $$('[data-lightbox]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      lbImg.src = a.getAttribute('href');
      if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
      doc.body.classList.add('is-locked');
    });
  });
  function closeLb() {
    if (typeof lb.close === 'function' && lb.open) lb.close(); else lb.removeAttribute('open');
    doc.body.classList.remove('is-locked');
  }
  lbClose.addEventListener('click', closeLb);
  lb.addEventListener('close', function () { doc.body.classList.remove('is-locked'); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lightbox__inner')) closeLb(); });

  /* ---------- Pre-select interest from flagship / card links ---------- */
  $$('[data-interest]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var sel = $('#f-int'), target = $('#interest-form');
      if (!sel || !target) return;
      e.preventDefault();
      var val = a.getAttribute('data-interest');
      $$('option', sel).forEach(function (o) { if (o.textContent.trim() === val) sel.value = o.textContent; });
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { var n = $('#f-name'); if (n) n.focus({ preventScroll: true }); }, 700);
    });
  });

  /* ---------- Forms ----------
     By default a form opens the visitor's email app addressed to info@ukbhm.org, so it works on any
     static host. To send to a form service instead, add data-endpoint="https://…" to the <form>;
     it will be POSTed as JSON. */
  var TO = 'info@ukbhm.org';
  $$('[data-form]').forEach(function (form) {
    var msg = $('.form__msg', form);
    function say(text) { msg.textContent = text; msg.classList.add('is-on'); }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $$('[required]', form).forEach(function (f) {
        var bad = f.type === 'checkbox' ? !f.checked : !f.value.trim();
        if (!bad && f.type === 'email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim());
        if (f.type !== 'checkbox') f.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad) ok = false;
      });
      if (!ok) { say('Please complete the highlighted fields, and tick the box to agree.'); var first = $('[aria-invalid="true"]', form) || $('input[type=checkbox]', form); if (first) first.focus(); return; }
      if ($('[name="website"]', form).value) return; // honeypot

      var d = {}; new FormData(form).forEach(function (v, k) { d[k] = v; });
      var endpoint = form.getAttribute('data-endpoint');

      if (endpoint) {
        fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(d) })
          .then(function (r) { if (!r.ok) throw new Error(); say('Thank you — your message has been sent. The BHM@40 team will be in touch.'); form.reset(); })
          .catch(function () { say('Sorry, something went wrong. Please email ' + TO + ' directly.'); });
        return;
      }

      var subject = (form.getAttribute('data-subject') || 'BHM@40 enquiry') + (d.interest ? ' — ' + d.interest : '');
      var body = 'Name: ' + d.name + '\nEmail: ' + d.email + (d.organisation ? '\nOrganisation: ' + d.organisation : '') +
        (d.interest ? '\nEnquiry: ' + d.interest : '') + '\n\n' + d.message;
      window.location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      say('Your email app should now open with your message ready to send to ' + TO + '. If it does not, please email us directly.');
    });

    form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') === 'true') e.target.setAttribute('aria-invalid', 'false'); });
  });

  /* ---------- Promo video: pause when it scrolls out of view ---------- */
  var promo = $('#promo');
  if (promo && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting && !promo.paused) promo.pause(); }); }, { threshold: 0.2 }).observe(promo);
  }

  /* ---------- Initial paint ---------- */
  onScroll();
})();


/* ---------- Skin background, press video, countdowns, live stream, Appeal QR ---------- */
(function () {
  var doc = document, reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var qs = new URLSearchParams(location.search);
  var now = function () { var t = qs.get('now'); return t ? new Date(t).getTime() : Date.now(); };

  /* Skin: scrolls slowly and stretches with scroll speed */
  var skin = doc.querySelector('.skin'), root2 = doc.documentElement;
  if (skin && !reduce) {
    var lastY = window.pageYOffset, vel = 0, raf = null;
    var tick = function () {
      var y = window.pageYOffset; vel = vel * 0.86 + (y - lastY) * 0.14; lastY = y;
      var st = Math.min(Math.abs(vel) * 0.004, 0.07);
      root2.style.setProperty('--skin-a', (-y * 0.08 % 1100).toFixed(1) + 'px');
      root2.style.setProperty('--skin-b', (-y * 0.03 % 2600).toFixed(1) + 'px');
      root2.style.setProperty('--skin-s', (1 + st).toFixed(4));
      root2.style.setProperty('--skin-s2', (1 + st * 0.6).toFixed(4));
      raf = Math.abs(vel) > 0.05 ? requestAnimationFrame(tick) : null;
    };
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  }

  /* Press highlights video + thumbnail */
  var pv = doc.getElementById('pressVideo'), ph = doc.getElementById('pressVideoPh');
  if (pv && ph) {
    var ready = false, label = ph.querySelector('.pv__s');
    var show = function () { ready = true; pv.hidden = false; ph.hidden = true; };
    pv.addEventListener('loadedmetadata', show);
    if (pv.readyState >= 1) show();
    ph.addEventListener('click', function () {
      if (ready) { show(); pv.play(); return; }
      pv.load();
      var t = setTimeout(function () { if (!ready && label) label.textContent = 'Video coming soon'; }, 1800);
      pv.addEventListener('loadedmetadata', function () { clearTimeout(t); pv.play(); }, { once: true });
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting && !pv.paused) pv.pause(); }); }, { threshold: 0.2 }).observe(pv);
    }
  }

  /* Generic countdowns */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fillCountdown(el, ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var map = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
    Object.keys(map).forEach(function (k) { var n = el.querySelector('[data-u="' + k + '"]'); if (n) n.textContent = k === 'd' ? (map.d < 10 ? pad(map.d) : map.d) : pad(map[k]); });
  }
  var counters = [].slice.call(doc.querySelectorAll('[data-countdown]'));
  function updateCounters() {
    counters.forEach(function (el) {
      var diff = new Date(el.getAttribute('data-countdown')).getTime() - now();
      fillCountdown(el, diff);
      var done = el.querySelector('.countdown__done');
      el.classList.toggle('is-done', diff <= 0);
      if (done && diff <= 0 && !done.textContent) done.textContent = 'It is time.';
      if (done) done.hidden = diff > 0;
    });
    var fc = doc.querySelector('[data-flash-count]');
    if (fc) {
      var d = new Date('2026-12-01T19:00:00Z').getTime() - now(), days = Math.ceil(d / 86400000);
      fc.textContent = d <= 0 ? (d > -3 * 3600000 ? 'Happening now' : '') : (days <= 1 ? 'Tomorrow' : days + ' days to go');
      if (d > 0 && d < 86400000 && new Date(now()).getUTCDate() === 1) fc.textContent = 'Today';
    }
  }
  updateCounters(); setInterval(updateCounters, 1000);

  /* Add-to-calendar (.ics) for the dinner */
  var ics = doc.getElementById('dinnerIcs');
  if (ics) {
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BHM40//Campaign Dinner//EN', 'BEGIN:VEVENT', 'UID:bhm40-campaign-dinner-20261201@ukbhm.org',
      'DTSTAMP:20261125T090000Z', 'DTSTART:20261201T190000Z', 'DTEND:20261201T220000Z', 'SUMMARY:BHM@40 Campaign Dinner',
      'LOCATION:Soho House\\, 40 Greek Street\\, London W1D 4EB', 'DESCRIPTION:An evening at Soho House to share the vision for BHM@40 and the 2027 programme.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    ics.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(body);
  }

  /* Opening Ceremony: countdown, then live stream from YouTube on the day */
  var dlg = doc.getElementById('liveDialog');
  if (dlg) {
    var start = new Date(dlg.getAttribute('data-start')).getTime(), card = doc.querySelector('.pc--live');
    var badge = doc.querySelector('[data-live-badge] span'), cw = doc.getElementById('liveCountWrap'), stage = doc.getElementById('liveStage');
    var frame = doc.getElementById('liveFrame'), note = doc.getElementById('liveNote'), title = doc.getElementById('liveEyebrow');
    var vid = (dlg.getAttribute('data-youtube-video') || '').trim(), ch = (dlg.getAttribute('data-youtube-channel') || '').trim();
    var forced = qs.get('live');
    var isLive = function () { return forced === '1' || (forced !== '0' && now() >= start); };
    var embed = function () {
      if (vid) return 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(vid) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
      if (ch) return 'https://www.youtube-nocookie.com/embed/live_stream?channel=' + encodeURIComponent(ch) + '&autoplay=1&rel=0&playsinline=1';
      return '';
    };
    var ytLink = function () { return vid ? 'https://www.youtube.com/watch?v=' + encodeURIComponent(vid) : (ch ? 'https://www.youtube.com/channel/' + encodeURIComponent(ch) + '/live' : ''); };
    var refresh = function () {
      var live = isLive(), d = start - now();
      if (card) card.classList.toggle('is-live', live);
      if (badge) badge.textContent = live ? 'Live now · Watch' : (d > 0 ? 'Watch live · ' + (Math.ceil(d / 86400000) <= 1 ? 'tomorrow' : Math.ceil(d / 86400000) + ' days to go') : 'Watch live');
    };
    refresh(); setInterval(refresh, 30000);
    var openDlg = function () {
      var live = isLive();
      cw.hidden = live; stage.hidden = !live;
      title.innerHTML = live ? '<span class="liveflag"><i aria-hidden="true"></i>Live from the Opening Ceremony</span>' : 'Opening Ceremony · 1 December 2026';
      frame.innerHTML = '';
      if (live) {
        var src = embed();
        if (src) {
          var f = doc.createElement('iframe'); f.src = src; f.title = 'Opening Ceremony live stream';
          f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'; f.allowFullscreen = true; f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
          frame.appendChild(f);
          note.innerHTML = 'Streaming from YouTube. <a href="' + ytLink() + '" target="_blank" rel="noopener">Open on YouTube</a>';
        } else {
          frame.innerHTML = '<div class="ph"><span>The live stream starts here.</span><small>Please stay on this page.</small></div>';
          note.textContent = '';
        }
      }
      updateCounters();
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      doc.body.classList.add('is-locked');
    };
    var closeDlg = function () { frame.innerHTML = ''; if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); doc.body.classList.remove('is-locked'); };
    doc.querySelectorAll('[data-live-open]').forEach(function (b) { b.addEventListener('click', openDlg); });
    doc.getElementById('liveClose').addEventListener('click', closeDlg);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDlg(); });
    dlg.addEventListener('close', function () { frame.innerHTML = ''; doc.body.classList.remove('is-locked'); });
    // when the countdown reaches zero while the dialog is open, switch to the stream
    setInterval(function () { if (dlg.open && !cw.hidden && isLive()) openDlg(); }, 1000);
  }

  /* Appeal QR code: encodes the full web address of the document, built in the browser */
  var qr = doc.getElementById('appealQR');
  if (qr && window.BHMQR) {
    var target = qr.getAttribute('data-url') || new URL(qr.getAttribute('data-doc'), doc.baseURI).href;
    var svg = BHMQR.svg(target, { ecc: 'M', quiet: 3, dark: '#0b0a08', light: '#ffffff' });
    qr.innerHTML = svg;
    qr.setAttribute('title', target);
    var dl = doc.getElementById('appealQRdl');
    if (dl) dl.addEventListener('click', function (e) {
      e.preventDefault();
      var big = BHMQR.svg(target, { ecc: 'M', quiet: 4, dark: '#000000', light: '#ffffff' });
      var img = new Image();
      img.onload = function () {
        var cv = doc.createElement('canvas'); cv.width = cv.height = 1200; var cx = cv.getContext('2d');
        cx.fillStyle = '#fff'; cx.fillRect(0, 0, 1200, 1200); cx.imageSmoothingEnabled = false; cx.drawImage(img, 0, 0, 1200, 1200);
        cv.toBlob(function (b) { var a = doc.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'BHM40-Appeal-QR.png'; doc.body.appendChild(a); a.click(); a.remove(); });
      };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(big);
    });
  }
})();
