/* AIforAlgo landing page behaviour. Vanilla JS, no dependencies. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- Header background once scrolled ---------- */
  var header = $('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { revealIO.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Spotlight follows the pointer on cards ---------- */
  $$('.card, .tile').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- Hero: animated data-network canvas ---------- */
  (function network() {
    var canvas = $('#net');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var hero = canvas.parentElement;
    var w = 0, h = 0, pts = [], raf = 0, visible = true;
    var mouse = { x: -9999, y: -9999 };
    var LINK = 140, MOUSE_LINK = 170;

    function size() {
      var r = hero.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(26, Math.min(78, Math.round((w * h) / 17000)));
      pts = [];
      for (var i = 0; i < n; i++) {
        pts.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28,
          r: Math.random() * 1.5 + 0.7, hot: Math.random() < 0.22
        });
      }
      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      var i, j, a, b, dx, dy, d;
      for (i = 0; i < pts.length; i++) {
        a = pts[i];
        for (j = i + 1; j < pts.length; j++) {
          b = pts[j]; dx = a.x - b.x; dy = a.y - b.y; d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK) {
            ctx.strokeStyle = 'rgba(96,165,250,' + ((1 - d / LINK) * 0.3).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        dx = a.x - mouse.x; dy = a.y - mouse.y; d = Math.sqrt(dx * dx + dy * dy);
        if (d < MOUSE_LINK) {
          ctx.strokeStyle = 'rgba(34,211,238,' + ((1 - d / MOUSE_LINK) * 0.55).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = a.hot ? 'rgba(34,211,238,.95)' : 'rgba(147,197,253,.75)';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.hot ? a.r + 0.6 : a.r, 0, 6.2832); ctx.fill();
      }
    }

    function step() {
      var i, p, dx, dy, d;
      for (i = 0; i < pts.length; i++) {
        p = pts[i];
        dx = mouse.x - p.x; dy = mouse.y - p.y; d = Math.sqrt(dx * dx + dy * dy);
        if (d < MOUSE_LINK && d > 1) { p.x += (dx / d) * 0.25; p.y += (dy / d) * 0.25; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10;
      }
      draw();
      raf = requestAnimationFrame(step);
    }

    function start() { if (!raf && !reduceMotion && visible && !document.hidden) raf = requestAnimationFrame(step); }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });

    var resizeTimer;
    window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(size, 150); });
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting; visible ? start() : stop();
      }).observe(hero);
    }
    size(); start();
  })();

  /* ---------- Floating mobile CTA: hide near the hero and the form ---------- */
  (function floatCta() {
    var cta = $('.float-cta'), hero = $('.hero'), contact = $('#contact');
    if (!cta || !hero || !contact || !('IntersectionObserver' in window)) return;
    var heroVisible = true, contactVisible = false;
    function update() { cta.classList.toggle('show', !heroVisible && !contactVisible); }
    new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; update(); }).observe(hero);
    new IntersectionObserver(function (e) { contactVisible = e[0].isIntersecting; update(); }, { threshold: 0.05 }).observe(contact);
  })();

  /* ---------- Contact form ---------- */
  (function contactForm() {
    var form = $('#contact-form');
    if (!form) return;
    var TO = 'aiforalgo@gmail.com';
    var ENDPOINT = 'https://formsubmit.co/ajax/' + TO;
    var errBox = $('#form-error'), okBox = $('#form-success');
    var btn = $('button[type="submit"]', form), label = $('.btn-label', btn);
    var select = $('#f-model');

    // "Discuss this" links and pricing models pre-fill the form
    $$('[data-interest]').forEach(function (a) {
      a.addEventListener('click', function () {
        var v = a.getAttribute('data-interest');
        $$('input[name="interests"]', form).forEach(function (cb) { if (cb.value === v) cb.checked = true; });
      });
    });
    $$('[data-model]').forEach(function (a) {
      a.addEventListener('click', function () {
        var v = a.getAttribute('data-model');
        Array.prototype.forEach.call(select.options, function (o) { if (o.text === v) select.value = o.value || o.text; });
      });
    });

    function collect() {
      var fd = new FormData(form), data = {};
      fd.forEach(function (value, key) { if (key !== 'interests') data[key] = value; });
      var picked = fd.getAll('interests');
      data.interests = picked.length ? picked.join(', ') : 'Not specified';
      return data;
    }

    function mailtoFallback(d) {
      var body = [
        'Name: ' + d.name, 'Email: ' + d.email, 'Company: ' + (d.company || '-'),
        'Engagement: ' + d.engagement_model, 'Interested in: ' + d.interests, '', d.message
      ].join('\n');
      return 'mailto:' + TO + '?subject=' + encodeURIComponent('Enquiry from the AIforAlgo website') + '&body=' + encodeURIComponent(body);
    }

    function showError(d) {
      errBox.hidden = false;
      errBox.textContent = '';
      errBox.appendChild(document.createTextNode('We couldn’t send that automatically. Your message is still in the form. '));
      var a = document.createElement('a');
      a.href = mailtoFallback(d);
      a.textContent = 'Send it with your email app instead';
      errBox.appendChild(a);
      errBox.appendChild(document.createTextNode(' or write to ' + TO + '.'));
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var data = collect();
      if (data._honey) return; // bots fill the hidden field
      errBox.hidden = true;
      btn.disabled = true; label.textContent = 'Sending…';

      var ctrl = 'AbortController' in window ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);

      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (json) {
          if (res.ok && String(json.success) === 'true') {
            form.hidden = true; okBox.hidden = false; okBox.focus();
          } else { throw new Error('rejected'); }
        });
      }).catch(function () {
        showError(data);
      }).then(function () {
        clearTimeout(timer);
        btn.disabled = false; label.textContent = 'Send message';
      });
    });
  })();
})();
