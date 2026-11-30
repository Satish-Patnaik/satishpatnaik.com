/* Satish Patnaik Baggam — academic site
   Progressive enhancement only: the page reads in full without this file. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Theme toggle ---------- */
  var themeBtn = document.querySelector('.theme-toggle');
  function currentTheme() {
    var set = root.getAttribute('data-theme');
    if (set) return set;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function labelTheme() {
    if (themeBtn) themeBtn.setAttribute('aria-label', 'Switch to ' + (currentTheme() === 'dark' ? 'light' : 'dark') + ' theme');
  }
  if (themeBtn) {
    labelTheme();
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      labelTheme();
    });
  }

  /* ---------- Mobile navigation ---------- */
  var navBtn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  function closeNav() {
    if (!nav || !navBtn) return;
    nav.classList.remove('is-open');
    navBtn.setAttribute('aria-expanded', 'false');
  }
  if (navBtn && nav) {
    navBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      navBtn.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        closeNav();
        navBtn.focus();
      }
    });
  }

  /* ---------- Research atlas: tabs and the eye diagram ---------- */
  var atlas = document.querySelector('.atlas');
  if (atlas) {
    var tabs = Array.prototype.slice.call(atlas.querySelectorAll('.tab'));
    var panels = Array.prototype.slice.call(atlas.querySelectorAll('.panel'));

    var select = function (tissue, moveFocus) {
      atlas.setAttribute('data-active', tissue);
      tabs.forEach(function (tab) {
        var on = tab.dataset.tissue === tissue;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        if (on && moveFocus) tab.focus();
      });
      panels.forEach(function (panel) {
        panel.hidden = panel.dataset.tissue !== tissue;
      });
    };

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab.dataset.tissue, false); });
      tab.addEventListener('keydown', function (e) {
        var to = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') to = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') to = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') to = 0;
        else if (e.key === 'End') to = tabs.length - 1;
        if (to === null) return;
        e.preventDefault();
        select(tabs[to].dataset.tissue, true);
      });
    });

    /* The diagram is a pointer shortcut; the tabs are the keyboard route. */
    Array.prototype.forEach.call(atlas.querySelectorAll('.tissue'), function (g) {
      g.addEventListener('click', function () { select(g.dataset.tissue, false); });
    });

    select(atlas.getAttribute('data-active') || tabs[0].dataset.tissue, false);

    /* A link to a paper from inside a panel should land on a visible entry. */
    atlas.addEventListener('click', function (e) {
      var link = e.target.closest('.panel__refs a');
      if (link) showAllPubs();
    });
  }

  /* ---------- Figures: enlarge in a dialog (without JS the link opens the image) ---------- */
  var lightbox = document.querySelector('.lightbox');
  if (lightbox && typeof lightbox.showModal === 'function') {
    var lightboxImg = lightbox.querySelector('img');
    var lightboxCap = document.getElementById('lightbox-caption');
    Array.prototype.forEach.call(document.querySelectorAll('.plate__link'), function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var thumb = link.querySelector('img');
        var cap = link.parentNode.querySelector('figcaption');
        lightboxImg.src = link.href;
        lightboxImg.alt = thumb ? thumb.alt : '';
        lightboxCap.textContent = cap ? cap.textContent.replace(/\s+/g, ' ').trim() : '';
        lightbox.showModal();
      });
    });
    /* A click on the dimmed area outside the figure closes it */
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) lightbox.close();
    });
  }

  /* ---------- Publications: filter and copy citation ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var pubs = Array.prototype.slice.call(document.querySelectorAll('.pub'));
  var status = document.getElementById('pub-status');

  function applyFilter(kind) {
    var shown = 0;
    pubs.forEach(function (pub) {
      var show = kind === 'all' || pub.dataset.type === kind;
      pub.hidden = !show;
      if (show) shown += 1;
    });
    chips.forEach(function (chip) {
      chip.setAttribute('aria-pressed', String(chip.dataset.filter === kind));
    });
    if (status) status.textContent = 'Showing ' + shown + (shown === 1 ? ' publication.' : ' publications.');
  }
  function showAllPubs() { if (chips.length) applyFilter('all'); }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () { applyFilter(chip.dataset.filter); });
  });

  function citationFor(pub) {
    var text = function (sel) {
      var el = pub.querySelector(sel);
      if (!el) return '';
      var clone = el.cloneNode(true);
      Array.prototype.forEach.call(clone.querySelectorAll('.tag'), function (t) { t.remove(); });
      return clone.textContent.replace(/\s+/g, ' ').trim();
    };
    var title = text('.pub__title');
    if (!/[.?!]$/.test(title)) title += '.';
    var doi = pub.querySelector('.pub__links a[href*="doi.org"]');
    return [text('.pub__authors'), title, text('.pub__venue'), doi ? doi.href : ''].filter(Boolean).join(' ');
  }

  function copyText(value) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(value);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = value;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy') ? resolve() : reject(new Error('copy failed')); }
      catch (err) { reject(err); }
      finally { document.body.removeChild(ta); }
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('.copy'), function (btn) {
    var label = btn.textContent;
    var timer = null;
    btn.addEventListener('click', function () {
      var pub = btn.closest('.pub');
      copyText(citationFor(pub)).then(function () {
        btn.textContent = 'Copied';
        btn.classList.add('is-done');
        if (status) status.textContent = 'Citation copied to clipboard.';
      }, function () {
        btn.textContent = 'Could not copy';
        if (status) status.textContent = 'Copying failed. Select the citation text and copy it manually.';
      }).then(function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.textContent = label;
          btn.classList.remove('is-done');
        }, 2200);
      });
    });
  });

  /* ---------- Section highlighting in the nav ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav ul a'));
  var sections = navLinks
    .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
    .filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          if (a.getAttribute('href') === '#' + entry.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Scroll reveal ---------- */
  var revealTargets = document.querySelectorAll('.section__head, .section__body, .facts');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        reveal.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(revealTargets, function (el) {
      el.classList.add('reveal');
      reveal.observe(el);
    });
  }

  /* ---------- Reading progress ---------- */
  var bar = document.querySelector('.progress__bar');
  if (bar) {
    var ticking = false;
    var update = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }
})();
