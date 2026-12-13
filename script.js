/* Metalex Soudure – script commun à toutes les pages.
   Chaque bloc ne s'active que si les éléments existent sur la page. */
(function () {
  var FB_PAGE = 'https://www.facebook.com/profile.php?id=61588205213844';
  var WA = 'https://wa.me/32498741063?text=';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id) { return document.getElementById(id); }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function store(key, val) {
    try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, val); } catch (e) { return null; }
  }

  var year = $('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Menu mobile ---------- */
  var burger = document.querySelector('.burger');
  var nav = $('nav');
  if (burger && nav) {
    function setMenu(open) {
      document.body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    }
    burger.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- Portfolio : filtres ---------- */
  var tiles = all('.tile');
  var chips = all('.chip');
  function applyFilter(f) {
    chips.forEach(function (c) {
      var on = c.dataset.filter === f;
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', on);
    });
    tiles.forEach(function (t) {
      var show = f === 'tout' || t.dataset.cat === f;
      t.hidden = !show;
      if (show) { t.classList.remove('is-in'); void t.offsetWidth; t.classList.add('is-in'); }
    });
  }
  if (chips.length) {
    chips.forEach(function (chip) {
      var f = chip.dataset.filter;
      chip.querySelector('span').textContent = f === 'tout' ? tiles.length : tiles.filter(function (t) { return t.dataset.cat === f; }).length;
      chip.addEventListener('click', function () {
        applyFilter(f);
        if (history.replaceState) history.replaceState(null, '', f === 'tout' ? location.pathname : '#' + f);
      });
    });
    // realisations.html#portails ouvre directement la bonne catégorie
    var wanted = location.hash.slice(1);
    if (chips.some(function (c) { return c.dataset.filter === wanted; })) applyFilter(wanted);
  }

  /* ---------- Vidéo : lecture quand visible ---------- */
  var vid = document.querySelector('.tile--video video');
  if (vid && 'IntersectionObserver' in window && !reduce) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { vid.preload = 'auto'; vid.play().catch(function () {}); }
        else vid.pause();
      });
    }, { threshold: 0.4 }).observe(vid);
  }

  /* ---------- Visionneuse ---------- */
  var viewer = $('viewer');
  if (viewer && tiles.length) {
    var stage = $('viewer-stage');
    var current = 0;
    function visible() { return tiles.filter(function (t) { return !t.hidden; }); }
    function show(i) {
      var list = visible();
      current = (i + list.length) % list.length;
      var t = list[current];
      stage.innerHTML = '';
      var el;
      if (t.dataset.video) {
        el = document.createElement('video');
        el.src = t.dataset.video; el.controls = true; el.autoplay = true; el.muted = true; el.loop = true; el.playsInline = true;
        el.setAttribute('aria-label', t.querySelector('video').getAttribute('aria-label'));
      } else {
        var img = t.querySelector('img');
        el = document.createElement('img');
        el.src = img.src; el.alt = img.alt;
      }
      stage.appendChild(el);
      var cap = t.querySelector('figcaption').textContent;
      $('viewer-cap').textContent = cap;
      $('viewer-wa').href = WA + encodeURIComponent('Bonjour Metalex, j\'ai vu « ' + cap + ' » sur votre site et je voudrais un devis pour un projet similaire.');
      $('viewer-count').textContent = (current + 1) + ' / ' + list.length;
    }
    tiles.forEach(function (t) {
      t.tabIndex = 0;
      t.setAttribute('role', 'button');
      t.setAttribute('aria-label', 'Agrandir : ' + t.querySelector('figcaption').textContent);
      function open() {
        if (!viewer.showModal) return;
        show(visible().indexOf(t));
        viewer.showModal();
      }
      t.addEventListener('click', open);
      t.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });
    viewer.querySelectorAll('[data-step]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); show(current + Number(b.dataset.step)); });
    });
    viewer.querySelector('.viewer__btn--close').addEventListener('click', function () { viewer.close(); });
    viewer.addEventListener('click', function (e) { if (e.target === viewer || e.target === stage) viewer.close(); });
    viewer.addEventListener('close', function () { stage.innerHTML = ''; });
    viewer.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') show(current + 1);
      if (e.key === 'ArrowLeft') show(current - 1);
    });
    var x0 = null;
    viewer.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    viewer.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  /* ---------- Avant / après ---------- */
  var ba = $('ba');
  if (ba) {
    var baRange = $('ba-range');
    baRange.addEventListener('input', function () { ba.style.setProperty('--pos', baRange.value + '%'); });
    var picks = all('.ba-pick');
    picks.forEach(function (pick) {
      pick.addEventListener('click', function () {
        picks.forEach(function (p) { var on = p === pick; p.classList.toggle('is-on', on); p.setAttribute('aria-pressed', on); });
        var before = $('ba-before'), after = $('ba-after');
        before.src = pick.dataset.before; before.alt = pick.dataset.beforeAlt;
        after.src = pick.dataset.after; after.alt = pick.dataset.afterAlt;
        baRange.value = 50; ba.style.setProperty('--pos', '50%');
        ba.classList.remove('is-in'); void ba.offsetWidth; ba.classList.add('is-in');
        var title = pick.querySelector('span').textContent;
        $('ba-text').textContent = pick.dataset.text;
        $('ba-wa').href = WA + encodeURIComponent('Bonjour Metalex, j\'ai vu votre « ' + title + ' » (avant / après) et je voudrais un devis pour un projet similaire : ');
      });
    });
  }

  /* ---------- Fil Facebook (chargé seulement après accord) ---------- */
  var feed = $('feed');
  if (feed) {
    function loadFeed() {
      var w = Math.min(500, Math.max(280, Math.round(feed.clientWidth)));
      var src = 'https://www.facebook.com/plugins/page.php?href=' + encodeURIComponent(FB_PAGE) +
        '&tabs=timeline&width=' + w + '&height=640&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false&locale=fr_FR';
      var frame = document.createElement('iframe');
      frame.src = src; frame.width = w; frame.height = 640;
      frame.title = 'Publications Facebook de Metalex Soudure';
      frame.loading = 'lazy';
      frame.setAttribute('allow', 'encrypted-media');
      frame.style.border = '0';
      $('feed-gate').replaceWith(frame);
      feed.classList.add('is-loaded');
    }
    $('feed-load').addEventListener('click', function () {
      if ($('feed-remember').checked) store('metalex-fb', 'ok');
      loadFeed();
    });
    if (store('metalex-fb') === 'ok') loadFeed();
  }

  /* ---------- Mentions légales : retirer l'accord au fil Facebook ---------- */
  var revoke = $('fb-revoke');
  if (revoke) {
    var status = $('fb-status');
    status.textContent = store('metalex-fb') === 'ok'
      ? 'Actuellement : le fil Facebook s\'affiche automatiquement sur cet appareil.'
      : 'Actuellement : le fil Facebook ne s\'affiche qu\'après votre clic.';
    revoke.addEventListener('click', function () {
      try { localStorage.removeItem('metalex-fb'); } catch (e) {}
      status.textContent = 'C\'est fait : le fil Facebook ne se chargera plus sans votre accord.';
    });
  }

  /* ---------- Formulaire de devis ---------- */
  var form = $('devis');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target;
      var err = $('f-err');
      if (!f.nom.value.trim() || !f.tel.value.trim() || !f.message.value.trim()) {
        err.hidden = false;
        (f.nom.value.trim() ? (f.tel.value.trim() ? f.message : f.tel) : f.nom).focus();
        return;
      }
      err.hidden = true;
      var body =
        'Bonjour Metalex, je souhaite un devis.\n\n' +
        'Nom : ' + f.nom.value + '\n' +
        'Téléphone : ' + f.tel.value + '\n' +
        'Type de travaux : ' + f.type.value + '\n' +
        'Commune : ' + f.commune.value + '\n\n' +
        f.message.value;
      var via = e.submitter && e.submitter.value;
      if (via === 'mail') {
        window.location.href = 'mailto:metalex@outlook.be?subject=' +
          encodeURIComponent('Demande de devis – ' + f.type.value) +
          '&body=' + encodeURIComponent(body);
      } else {
        window.open(WA + encodeURIComponent(body), '_blank', 'noopener');
      }
    });
  }
})();
