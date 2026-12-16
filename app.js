/* Flow Vitalité : Cerveau & Concentration. Appli hors ligne, sans compte.
   Contenu : data/<langue>/*.json. Données de l'utilisateur : localStorage de l'appareil, jamais envoyées. */
(function () {
  'use strict';
  var APP_VERSION = '0.5.8';
  var SITE = { url: 'https://jpdev34.github.io/flow-vitalite/', editeur: 'JPdev34', contact: 'jptdev34@gmail.com', dons: 'https://ko-fi.com/jpdev34', site: 'https://jpdev34.github.io/' };
  var KEY = 'fv-donnees', LANGS = ['fr', 'en', 'es'], LANG = 'fr';
  var FILES = ['ui', 'programme', 'techniques', 'respirations', 'sommeil', 'manger', 'recettes', 'bouger', 'fiches', 'liens', 'mental'];
  /* Fichiers déjà traduits par langue (les autres restent en français). */
  var READY = { fr: FILES, en: ['ui', 'respirations', 'techniques', 'programme', 'sommeil', 'mental', 'fiches', 'liens', 'bouger', 'manger', 'recettes'], es: ['ui', 'respirations', 'techniques', 'programme', 'sommeil', 'mental', 'fiches', 'liens', 'bouger', 'manger', 'recettes'] };
  var DS = window.FV_DESSINS || { exo: function () { return ''; }, fixe: function () { return ''; }, ids: [] };
  var D = {}, T = {}, S = load();
  var NL = (navigator.language || 'fr').slice(0, 2); LANG = LANGS.indexOf(S.lang) >= 0 ? S.lang : (LANGS.indexOf(NL) >= 0 ? NL : 'en');
  document.documentElement.lang = LANG;
  var LOC = { fr: 'fr-FR', en: 'en-GB', es: 'es-ES' }[LANG];
  var app = document.getElementById('app');
  var cleanup = [];

  /* ---------- Outils ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* Mini mise en forme : **gras**, *italique*, [texte](lien), ==surligné== */
  function md(s) {
    return esc(s).replace(/__([^_]+?)__/g, '<u class="l"><b>$1</b></u>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/==(.+?)==/g, '<span class="mark">$1</span>')
      .replace(/(^|[^*])\*([^*]+?)\*/g, '$1<i>$2</i>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, t, u) {
        var ext = /^https?:/.test(u);
        return '<a href="' + u + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + t + (ext ? ' ↗' : '') + '</a>';
      }).replace(/\n/g, '<br>');
  }
  function todayStr(d) { d = d || new Date(); var z = function (n) { return String(n).padStart(2, '0'); }; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
  function addDays(s, n) { var p = s.split('-').map(Number); return todayStr(new Date(p[0], p[1] - 1, p[2] + n)); }
  function niceDate(s) { var p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }); }
  function fmt(n, d) { return (Math.round(n * Math.pow(10, d || 1)) / Math.pow(10, d || 1)).toString().replace('.', LANG === 'en' ? '.' : ','); }
  function mmss(s) { s = Math.max(0, Math.ceil(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function t(k) { return T[k] || k; }
  function enText(s) { s = s.replace(/\u00a0/g, ' ').replace(/ ([:!?;])/g, '$1'); return LANG === 'es' ? s.replace(/« /g, '«').replace(/ »/g, '»') : s.replace(/« ?/g, '"').replace(/ ?»/g, '"'); }
  function enPunct(root) { if (LANG === 'fr' || !root) return; var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) { var v = n.nodeValue; if (/ [:!?;]|\u00a0|« | »|[«»]/.test(v)) { var r = enText(v); if (r !== v) n.nodeValue = r; } } }
  function toast(msg) { if (LANG !== 'fr') msg = enText(String(msg)); var el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; document.body.appendChild(el); setTimeout(function () { el.remove(); }, 2200); }
  function onLeave(fn) { cleanup.push(fn); }

  /* ---------- Stockage ---------- */
  function blank() { return { v: 1, prenom: '', onboard: false, theme: '', prog: { jour: 0, debut: '' }, journal: {}, mesures: [], profil: { taille: '', sexe: '' }, cartes: {}, mesCartes: [], respi: { calme: 10 }, regime: [], niveau: 'debutant', mesRecettes: [] }; }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v) return Object.assign(blank(), s); } catch (e) { } return blank(); }
  var saveWarned = false;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { if (!saveWarned) { saveWarned = true; toast(t('pas_enregistre')); } } }
  /* Boîte de confirmation dessinée (pas de confirm() du navigateur) */
  function ask(msg, yes) {
    var w = document.createElement('div'); w.className = 'ask';
    w.innerHTML = '<div class="card tape" role="dialog" aria-modal="true"><p class="label" style="font-size:1.25rem">' + esc(msg) + '</p><div class="row c"><button class="btn" data-a="0">' + t('non') + '</button><button class="btn main" data-a="1">' + t('oui') + '</button></div></div>';
    w.onclick = function (e) { var a = e.target.getAttribute('data-a'); if (a === null && e.target !== w) return; w.remove(); if (a === '1') yes(); };
    document.body.appendChild(w); w.querySelector('[data-a="1"]').focus();
  }
  function day(date) { date = date || todayStr(); return S.journal[date] || (S.journal[date] = { done: {} }); }
  function score(k, v) { var d = day(); d[k] = v; save(); }

  /* ---------- Dessins (style crayon) ---------- */
  var ROUGH = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter></svg>';
  var ICONS = {
    cerveau: '<path d="M32 14c-6-6-17-3-17 6-7 1-9 10-4 14-4 6 1 14 8 13 2 6 11 7 13 1V14z"/><path d="M32 14c6-6 17-3 17 6 7 1 9 10 4 14 4 6-1 14-8 13-2 6-11 7-13 1"/><path d="M22 24c3 0 5 2 5 5M18 37c3-2 7-1 8 2M42 24c-3 0-5 2-5 5M46 37c-3-2-7-1-8 2"/>',
    respirer: '<path d="M8 24h30c6 0 8-8 2-9-4 0-5 3-4 5"/><path d="M8 34h40c7 0 9 9 2 10-4 0-6-3-4-6"/><path d="M8 44h20c5 0 6 6 1 7"/>',
    sommeil: '<path d="M40 10c-12 2-19 14-15 26 4 11 17 16 28 10-14 0-22-16-13-36z"/><path d="M14 14h8l-8 8h8M10 30h6l-6 6h6"/>',
    manger: '<circle cx="32" cy="34" r="19"/><circle cx="32" cy="34" r="12"/><path d="M8 12v12c0 3 2 4 4 4v26M12 12v10M16 12v12c0 3-2 4-4 4"/><path d="M54 12c-4 2-5 9-5 14h5v28"/>',
    bouger: '<circle cx="38" cy="11" r="5"/><path d="M36 18l-6 14 9 6-3 16M30 32l-10 2-4 10M33 24l10 6 8-2M39 38l9 6"/>',
    jour: '<rect x="10" y="12" width="44" height="42" rx="4"/><path d="M10 24h44M20 7v9M44 7v9"/><path d="M22 38l6 6 12-12"/>',
    fiches: '<rect x="14" y="18" width="38" height="28" rx="3" transform="rotate(-8 33 32)"/><rect x="10" y="22" width="38" height="28" rx="3"/><path d="M17 31h24M17 38h16"/>',
    suivi: '<path d="M10 52h46M12 52V10"/><path d="M16 44l10-10 8 6 14-18"/><path d="M44 22h5v5"/>',
    plus: '<circle cx="32" cy="32" r="22"/><path d="M32 22v20M22 32h20"/>',
    etoile: '<path d="M32 8l6 15 16 1-12 10 4 16-14-9-14 9 4-16-12-10 16-1z"/>',
    livre: '<path d="M32 16c-6-4-14-5-22-4v36c8-1 16 0 22 4 6-4 14-5 22-4V12c-8-1-16 0-22 4zM32 16v36"/>',
    lien: '<path d="M27 37l10-10M24 30l-6 6a7 7 0 0010 10l6-6M40 34l6-6a7 7 0 00-10-10l-6 6"/>'
  };
  function icon(name, size) { return '<svg viewBox="0 0 64 64" width="' + (size || 64) + '" height="' + (size || 64) + '" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" filter="url(#rough)" aria-hidden="true">' + (ICONS[name] || '') + '</svg>'; }
  var MASCOT = '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" filter="url(#rough)" aria-hidden="true"><path d="M50 22c-9-9-26-5-26 9-10 2-13 15-6 21-6 9 2 21 12 19 3 9 17 10 20 2 3 8 17 7 20-2 10 2 18-10 12-19 7-6 4-19-6-21 0-14-17-18-26-9z" fill="var(--hl-soft)"/><circle cx="40" cy="50" r="3" fill="currentColor"/><circle cx="60" cy="50" r="3" fill="currentColor"/><path d="M41 62c5 5 13 5 18 0"/><path d="M50 22v10M35 42c3-4 7-4 10 0M55 42c3-4 7-4 10 0"/><path d="M80 18l4-6M86 26l7-2M74 12l1-7" stroke="var(--bouger)"/></svg>';

  /* ---------- Rendu de blocs de contenu ---------- */
  function blocks(list) {
    return (list || []).map(function (b) {
      if (typeof b === 'string') return '<p>' + md(b) + '</p>';
      if (b.h) return '<h2>' + md(b.h) + '</h2>';
      if (b.h3) return '<h3>' + md(b.h3) + '</h3>';
      if (b.p) return '<p>' + md(b.p) + '</p>';
      if (b.ul) return '<ul class="dots">' + b.ul.map(function (x) { return '<li>' + md(x) + '</li>'; }).join('') + '</ul>';
      if (b.steps) return '<ol class="steps">' + b.steps.map(function (x) { return '<li>' + stepHtml(x) + '</li>'; }).join('') + '</ol>';
      if (b.dessin) return dsLang(DS.fixe(b.dessin)) + (b.legende ? '<p class="small muted center">' + md(b.legende) + '</p>' : '');
      if (b.exo) return exoFig(b.exo) + '<p class="center"><a href="#exo/' + b.exo + '">' + t('voir_exercice') + ' →</a></p>';
      if (b.exos) return exoGrid(b.exos === true ? null : b.exos);
      if (b.rappel) return rappel(b.rappel);
      if (b.tel) return telHtml(b.tel);
      if (b.note) return '<div class="card note alt">' + (b.titre ? '<h3>' + md(b.titre) + '</h3>' : '') + '<p>' + md(b.note) + '</p></div>';
      if (b.warn) return '<div class="card warn"><h3>⚠️ ' + md(b.titre || t('attention')) + '</h3>' + (Array.isArray(b.warn) ? '<ul class="dots">' + b.warn.map(function (x) { return '<li>' + md(x) + '</li>'; }).join('') + '</ul>' : '<p>' + md(b.warn) + '</p>') + '</div>';
      if (b.table) return '<div class="scroll"><table class="tbl"><thead><tr>' + b.table.head.map(function (x) { return '<th>' + md(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + b.table.rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + md(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      if (b.tool) return '<p><a class="btn main" href="#outil/' + b.tool + '">▶ ' + md(b.label || toolName(b.tool)) + '</a></p>';
      if (b.respi) return '<p><a class="btn main" href="#respiration/' + b.respi + '">🌬️ ' + md(b.label || respiName(b.respi)) + '</a></p>';
      if (b.go) return '<p><a class="btn" href="' + b.go + '">' + md(b.label) + ' →</a></p>';
      if (b.links) return linksHtml(b.links);
      if (b.box) return '<div class="card tape">' + blocks(b.box) + '</div>';
      return '';
    }).join('');
  }
  /* Une étape peut être un texte simple, ou {t: texte, x: explication, exo: id de dessin, respi, outil} :
     la phrase devient cliquable et ouvre son explication. */
  function stepHtml(x) {
    if (typeof x === 'string') return md(x);
    var inner = (x.exo ? '<div class="animbox">' + DS.anim(x.exo) + '</div>' : '') + (x.x ? (Array.isArray(x.x) ? blocks(x.x) : '<p>' + md(x.x) + '</p>') : '') +
      (x.exo ? '<p><a href="#exo/' + x.exo + '">' + t('voir_exercice') + ' →</a></p>' : '') +
      (x.respi ? blocks([{ respi: x.respi }]) : '') + (x.outil ? blocks([{ tool: x.outil }]) : '') + (x.go ? '<p><a href="' + x.go + '">' + md(x.golabel || t('en_savoir_plus')) + ' →</a></p>' : '');
    return '<details><summary>' + md(x.t) + '</summary><div>' + inner + '</div></details>';
  }
  function exoData(id) { return ((D.bouger && D.bouger.exos) || []).find(function (e) { return e.id === id; }); }
  function exoFig(id) { var e = exoData(id); return DS.exo(id, e ? e.legendes : []); }
  function exoGrid(ids) {
    var list = (D.bouger.exos || []).filter(function (e) { return !ids || ids.indexOf(e.id) >= 0; });
    return '<div class="exogrid">' + list.map(function (e) { return '<a href="#exo/' + e.id + '">' + DS.exo(e.id, []) + esc(e.nom) + '</a>'; }).join('') + '</div>';
  }
  function telHtml(list) {
    return '<div class="card">' + list.map(function (h) {
      return '<div class="helpline"><span class="em">' + (h.em || '📞') + '</span><div style="flex:1"><b>' + esc(h.nom) + '</b><div class="small muted">' + md(h.texte || '') + '</div></div>' +
        (h.num ? '<a class="tel" href="tel:' + h.num.replace(/\s/g, '') + '">' + esc(h.num) + '</a>' : '') + (h.url ? ' <a href="' + esc(h.url) + '" target="_blank" rel="noopener">' + t('site') + ' ↗</a>' : '') + '</div>';
    }).join('') + '</div>';
  }
  /* Piqûres de rappel : c'est la volonté qui paie */
  var rappelN = 0;
  function rappel(k) {
    var R = D.ui.rappels || []; if (!R.length) return '';
    var n = Math.floor(Date.now() / 864e5) + (typeof k === 'number' ? k : rappelN++ * 7);
    return '<div class="card rappel"><span class="label">💪 ' + t('piqure_rappel') + '</span><p>' + md(R[n % R.length]) + '</p></div>';
  }
  var COSTS = ['gratuit', 'don', 'partiel', 'payant'];
  function costTag(l) { var c = l.cout || 0; return '<span class="cost c' + c + '">' + t('cout_' + COSTS[c]) + '</span>'; }
  function linkRow(l) {
    return '<div class="link"><span class="em">' + (l.type === 'video' ? '🎬' : l.type === 'appli' ? '📱' : '🌐') + '</span><div><a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.nom) + ' ↗</a>' + costTag(l) + '<div class="small muted">' + md(l.texte || '') + '</div></div></div>';
  }
  function byCost(a, b) { return ((a.cout || 0) - (b.cout || 0)) || ((a.rang || 0) - (b.rang || 0)); }
  function linksHtml(ids) {
    var all = allLinks();
    var ls = ids.map(function (id) { return all[id]; }).filter(Boolean).sort(byCost);
    if (!ls.length) return '';
    return '<div class="card alt"><h3>🔗 ' + t('pour_aller_plus_loin') + '</h3>' + ls.map(linkRow).join('') + '</div>';
  }
  var _links = null;
  function allLinks() { if (_links) return _links; _links = {}; (D.liens.categories || []).forEach(function (c) { c.liens.forEach(function (l) { _links[l.id] = l; }); }); return _links; }
  function toolName(id) { return T['outil_' + id] || (TOOLS[id] && TOOLS[id].nom) || id; }
  function respiName(id) { var r = (D.respirations.liste || []).find(function (x) { return x.id === id; }); return r ? r.nom : id; }
  function preuve(n) { var p = (D.ui.preuves || [])[n]; return p ? '<span class="tag p' + n + '">' + esc(p) + '</span>' : ''; }

  /* ---------- Mise en page ---------- */
  var NAV = [['accueil', 'plus', 'nav_accueil', '🏠'], ['jour', 'jour', 'nav_jour', '📅'], ['fiches', 'fiches', 'nav_fiches', '🃏'], ['suivi', 'suivi', 'nav_suivi', '📈'], ['plus', 'plus', 'nav_plus', '☰']];
  function page(title, sub, body, opts) {
    opts = opts || {};
    var root = location.hash.slice(1).split('/')[0] || 'accueil';
    var top = '<header class="top">' + (opts.back !== false && root !== 'accueil' ? '<button class="back" id="back" aria-label="' + t('retour') + '">←</button>' : '<span style="width:34px;color:var(--ink)">' + MASCOT.replace('<svg ', '<svg width="34" height="34" ') + '</span>') +
      '<div class="ttl">' + esc(title) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>' +
      '<a class="heart" href="#partager" title="' + t('partager_soutenir') + '">💛 <span class="hl-t">' + t('partager_court') + '</span></a>' +
      '<button class="tbtn" id="themeBtn" aria-label="' + t('changer_theme') + '">' + (document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙') + '</button></header>';
    var nav = '<nav class="nav" aria-label="Menu">' + NAV.map(function (n) {
      var cur = (n[0] === root) || (n[0] === 'accueil' && ['porte', 'programme', 'seance', 'technique', 'techniques', 'respirer', 'respiration', 'sommeil', 'manger', 'rubrique', 'menus', 'conseils', 'astuces', 'grand-mere', 'recettes', 'recette', 'ajouter-recette', 'bouger', 'niveau', 'outil', 'page', 'exo', 'exos', 'mental', 'theme', 'partager'].indexOf(root) >= 0);
      return '<a href="#' + n[0] + '"' + (cur ? ' aria-current="page"' : '') + '><span class="i">' + n[3] + '</span><span class="l">' + t(n[2]) + '</span></a>';
    }).join('') + '</nav>';
    app.innerHTML = ROUGH + top + '<main id="main" tabindex="-1">' + body + '</main>' + nav;
    enPunct(app);
    if (LANG !== 'fr' && !window.__enObs && window.MutationObserver) { window.__enObs = new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') { var v = m.target.nodeValue, r = enText(v); if (r !== v) m.target.nodeValue = r; } else m.addedNodes.forEach(function (x) { if (x.nodeType === 3) { var v = x.nodeValue, r = enText(v); if (r !== v) x.nodeValue = r; } else enPunct(x); }); }); }); window.__enObs.observe(document.body, { childList: true, subtree: true, characterData: true }); }
    var b = $('back'); if (b) b.onclick = goBack;
    $('themeBtn').onclick = function () { var dark = document.documentElement.getAttribute('data-theme') === 'dark'; S.theme = dark ? 'light' : 'dark'; save(); applyTheme(); route(); };
    window.scrollTo(0, 0);
  }
  function applyTheme() {
    var th = S.theme || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', th);
  }

  /* ---------- Routeur ---------- */
  var VIEWS = {};
  /* Historique interne : le bouton ← marche toujours, même si l'appli a été ouverte directement sur une page. */
  var HIST = [];
  var PARENT = { recette: '#recettes', recettes: '#manger', rubrique: '#manger', menus: '#manger', conseils: '#manger', astuces: '#manger', 'grand-mere': '#manger', 'ajouter-recette': '#manger', respiration: '#respirer', niveau: '#bouger', exo: '#bouger', exos: '#bouger', theme: '#mental', seance: '#programme', technique: '#porte/cerveau', techniques: '#porte/cerveau', outil: '#porte/cerveau', paquet: '#fiches', reviser: '#fiches', etudes: '#accueil', liens: '#plus', page: '#plus' };
  function goBack() {
    var cur = location.hash || '#accueil', root = cur.slice(1).split('/')[0];
    while (HIST.length && HIST[HIST.length - 1] === cur) HIST.pop();
    var prev = HIST.pop() || PARENT[root] || '#accueil';
    if (prev === cur) prev = '#accueil';
    location.hash = prev;
  }
  function route() {
    cleanup.forEach(function (f) { try { f(); } catch (e) { } }); cleanup = [];
    var hh = location.hash || '#accueil';
    if (!/^#porte\/(?!cerveau)/.test(hh) && HIST[HIST.length - 1] !== hh) { HIST.push(hh); if (HIST.length > 60) HIST.shift(); }
    if (!S.onboard) return viewOnboard();
    var h = location.hash.slice(1) || 'accueil', parts = h.split('/');
    var v = VIEWS[parts[0]] || VIEWS.accueil;
    v(decodeURIComponent(parts[1] || ''), decodeURIComponent(parts[2] || ''));
  }
  window.addEventListener('hashchange', route);

  /* ---------- Premier lancement ---------- */
  function viewOnboard(step) {
    step = step || 0;
    var steps = D.ui.onboarding;
    var s = steps[step], last = step === steps.length - 1;
    app.innerHTML = ROUGH + '<main><div class="onb card tape"><div style="color:var(--' + (s.couleur || 'ink') + ')">' + (s.icone ? icon(s.icone, 150) : MASCOT) + '</div><h1>' + md(s.titre) + '</h1>' + blocks(s.texte) +
      (last ? '<label class="f" style="text-align:left">' + t('ton_prenom') + '<input class="inp" id="prenom" autocomplete="given-name" maxlength="30"></label><p></p>' : '') +
      (step === 0 ? langSeg() : '') + '<div class="dotsnav">' + steps.map(function (_, i) { return '<i class="' + (i === step ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<div class="row c">' + (step ? '<button class="btn" id="prev">← ' + t('retour') + '</button>' : '') + '<button class="btn main" id="next">' + (last ? t('cest_parti') : t('suivant')) + ' →</button></div></div></main>';
    if ($('prev')) $('prev').onclick = function () { viewOnboard(step - 1); }; bindLang();
    $('next').onclick = function () {
      if (!last) return viewOnboard(step + 1);
      S.prenom = ($('prenom').value || '').trim(); S.onboard = true; save(); location.hash = '#accueil'; route();
    };
  }

  /* ---------- Accueil ---------- */
  VIEWS.accueil = function () {
    var P = D.ui.portes;
    var j = S.prog.jour;
    var bang = LANG === 'fr' ? ' !' : '!'; var hello = S.prenom ? t('bonjour') + ' ' + S.prenom + bang : t('bonjour') + bang;
    var body = '<div class="hello"><span style="color:var(--ink)">' + MASCOT + '</span><div><h1 style="margin:0">' + esc(hello) + '</h1><p class="muted" style="margin:0">' + md(t('accueil_sous')) + '</p></div></div>' +
      '<a class="today-btn" href="#jour"><span class="big">✨ ' + t('que_faire') + '</span><span class="sub">' + (j ? (j > D.programme.jours.length ? t('mode_entretien') : t('tu_es_au_jour') + ' ' + j + ' / ' + D.programme.jours.length) : t('commencer_programme')) + '</span></a>' +
      '<a class="item" href="#etudes" style="border:2px solid var(--cerveau)"><span class="em">🎓</span><div><b>' + t('etudes_bandeau') + '</b><span class="d">' + t('etudes_bandeau_d') + '</span></div><span class="go">→</span></a>' +
      '<h2>' + t('les_portes') + '</h2><div class="doors">' + P.map(function (p) {
        return '<a class="door" href="#' + p.route + '" style="--c:var(--' + p.id + ')">' + icon(p.id, 70) + '<b>' + esc(p.nom) + '</b><span>' + esc(p.texte) + '</span></a>';
      }).join('') + '</div>' +
      '<div class="grid2"><a class="item" href="#programme"><span class="em">🗺️</span><div><b>' + t('programme_30') + '</b><span class="d">' + t('programme_30_d') + '</span></div><span class="go">→</span></a>' +
      '<a class="item" href="#techniques"><span class="em">🧰</span><div><b>' + t('toutes_techniques') + '</b><span class="d">' + t('toutes_techniques_d') + '</span></div><span class="go">→</span></a></div>' +
      '<div class="card note"><h3>💡 ' + t('astuce_du_jour') + '</h3><p>' + md(astuceDuJour()) + '</p></div>' + rappel(0) +
      '<a class="card share" href="#partager" style="text-decoration:none;color:var(--ink)"><img src="icons/qr.svg" alt="" width="120" height="120"><div style="flex:1;min-width:160px"><h3 style="margin:0">💛 ' + t('partager_titre') + '</h3><p class="small" style="margin:.3em 0">' + t('partager_accroche') + '</p><span class="btn small main">' + t('partager_soutenir') + ' →</span></div></a>';
    page('Flow Vitalité', t('sous_titre'), body, { back: false });
  };
  VIEWS.etudes = function () {
    var E = D.ui.etudes;
    var body = blocks(E.intro) + '<h2>' + t('etudes_pour_qui') + '</h2>' + blocks([{ ul: E.pour_qui }]) +
      '<h2>' + t('etudes_problemes') + '</h2>' + blocks([{ table: E.problemes }]) +
      '<h2>' + t('etudes_plan') + '</h2>' + blocks(E.plan) +
      '<a class="btn main big" href="#jour">✨ ' + t('que_faire') + '</a>' + blocks([{ note: E.fin }]) + '<a class="btn" href="#partager">💛 ' + t('partager_titre') + ' →</a>';
    page('🎓 ' + t('etudes_titre'), t('etudes_d'), body);
  };
  function astuceDuJour() { var a = D.ui.astuces || ['']; var n = Math.floor(Date.now() / 864e5); return a[n % a.length]; }

  /* ---------- Portes ---------- */
  VIEWS.porte = function (id) {
    if (id === 'cerveau') return VIEWS.cerveau();
    location.replace('#' + id);
  };
  VIEWS.cerveau = function () {
    var cats = D.techniques.categories;
    var body = '<div style="--c:var(--cerveau)" class="doodle">' + icon('cerveau', 90) + '</div>' + blocks(D.techniques.intro) +
      '<a class="item" href="#programme"><span class="em">🗺️</span><div><b>' + t('programme_30') + '</b><span class="d">' + t('programme_30_d') + '</span></div><span class="go">→</span></a>' +
      '<h2>' + t('exercices_interactifs') + '</h2><div class="grid3">' + Object.keys(TOOLS).filter(function (k) { return TOOLS[k].porte === 'cerveau'; }).map(function (k) {
        return '<a class="need" href="#outil/' + k + '"><span class="em">' + TOOLS[k].em + '</span>' + esc(toolName(k)) + '</a>';
      }).join('') + '</div>' +
      '<h2>' + t('techniques_par_theme') + '</h2>' + cats.filter(function (c) { return c.porte === 'cerveau'; }).map(function (c) {
        return '<a class="item" href="#techniques/' + c.id + '"><span class="em">' + c.em + '</span><div><b>' + esc(c.nom) + '</b><span class="d">' + esc(c.texte) + '</span></div><span class="go">→</span></a>';
      }).join('') + blocks(D.techniques.fin);
    page(t('porte_cerveau'), t('porte_cerveau_s'), body);
  };

  /* ---------- Techniques ---------- */
  VIEWS.techniques = function (cat) {
    var cats = D.techniques.categories, list = D.techniques.liste;
    var cur = cat || 'tout';
    var body = '<div class="chips">' + [{ id: 'tout', nom: t('tout'), em: '📚' }].concat(cats).map(function (c) {
      return '<button class="chip" data-c="' + c.id + '" aria-pressed="' + (c.id === cur) + '">' + c.em + ' ' + esc(c.nom) + '</button>';
    }).join('') + '</div><p class="small muted">' + md(t('niveau_preuve_aide')) + '</p><div id="tl"></div>';
    var c0 = cats.find(function (c) { return c.id === cur; });
    page(c0 ? c0.nom : t('toutes_techniques'), t('toutes_techniques_d'), body);
    function draw() {
      var items = list.filter(function (x) { return cur === 'tout' || x.cat === cur; });
      $('tl').innerHTML = items.map(function (x) {
        return '<a class="item" href="#technique/' + x.id + '"><span class="em">' + (x.em || '✏️') + '</span><div><b>' + esc(x.titre) + '</b><span class="d">' + esc(x.resume || '') + '</span><div class="tags"><span class="tag">⏱ ' + esc(x.duree || '') + '</span>' + preuve(x.preuve) + '</div></div><span class="go">→</span></a>';
      }).join('') || '<div class="empty">' + t('rien_ici') + '</div>';
    }
    document.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { cur = b.dataset.c; history.replaceState(null, '', '#techniques/' + cur); document.querySelectorAll('[data-c]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); draw(); }; });
    draw();
  };
  VIEWS.technique = function (id) {
    var x = D.techniques.liste.find(function (y) { return y.id === id; });
    if (!x) return VIEWS.techniques();
    var body = '<div class="card tape" style="--tape:var(--cerveau)"><h1>' + (x.em || '') + ' ' + esc(x.titre) + '</h1><div class="tags"><span class="tag">⏱ ' + esc(x.duree || '') + '</span>' + (x.moment ? '<span class="tag">🕐 ' + esc(x.moment) + '</span>' : '') + preuve(x.preuve) + '</div>' +
      (x.resume ? '<p class="hand">' + md(x.resume) + '</p>' : '') + '</div>' +
      '<h2>' + t('comment_faire') + '</h2>' + blocks([{ steps: x.etapes }]) +
      (x.outil ? blocks([{ tool: x.outil }]) : '') + (x.respi ? blocks([{ respi: x.respi }]) : '') +
      '<h2>' + t('pourquoi_ca_marche') + '</h2>' + blocks([x.pourquoi]) +
      (x.plus ? blocks(x.plus) : '') + (x.attention ? blocks([{ warn: x.attention }]) : '') + (x.liens ? linksHtml(x.liens) : '');
    page(x.titre, '', body);
  };

  /* ---------- Programme 30 séances ---------- */
  VIEWS.programme = function () {
    var P = D.programme;
    var body = blocks(P.intro) + '<h2>' + t('deroule_seance') + '</h2><div class="scroll"><table class="tbl"><thead><tr><th>' + t('moment') + '</th><th>' + t('duree') + '</th><th>' + t('contenu') + '</th></tr></thead><tbody>' +
      P.seance.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td><td>' + md(r[2]) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      P.semaines.map(function (w) {
        var ph = (P.phases || []).find(function (p) { return p.n === w.phase && P.semaines.find(function (z) { return z.phase === p.n; }) === w; });
        return (ph ? '<h2 class="hand" style="margin-top:22px">' + esc(ph.titre) + ' <span class="small muted">· ' + esc(ph.d) + '</span></h2>' : '') + '<div class="card' + (w.n % 2 ? '' : ' alt') + '"><h2 style="margin-top:0">' + t('semaine') + ' ' + w.n + ' : ' + esc(w.titre) + '</h2><p><b>' + t('objectif') + ' :</b> ' + md(w.objectif) + '</p>' +
          '<div class="tags"><span class="tag">🏃 ' + esc(w.sport) + '</span><span class="tag">🥗 ' + esc(w.alimentation) + '</span><span class="tag">😴 ' + esc(w.sommeil) + '</span></div>' +
          P.jours.filter(function (j) { return j.semaine === w.n; }).map(function (j) {
            var done = S.prog.jour > j.n;
            return '<a class="item" href="#seance/' + j.n + '"><span class="em">' + (done ? '✅' : j.n === S.prog.jour ? '👉' : '📄') + '</span><div><b>' + t('jour') + ' ' + j.n + ' : ' + esc(j.titre) + '</b><span class="d">' + esc(j.flash.titre) + ' · ' + esc(j.focus.titre) + '</span></div><span class="go">→</span></a>';
          }).join('') + '</div>';
      }).join('') + '<h2>' + t('tests_vendredi') + '</h2>' + blocks(P.tests) + '<h2>' + t('apres_30') + '</h2>' + blocks(P.entretien) + '<h2>' + t('ce_qui_est_prouve') + '</h2>' + blocks(P.preuves);
    page(t('programme_30'), t('programme_30_d'), body);
  };
  VIEWS.seance = function (n) {
    n = Number(n) || 1;
    var P = D.programme, j = P.jours.find(function (x) { return x.n === n; });
    if (!j) return VIEWS.programme();
    var w = P.semaines.find(function (x) { return x.n === j.semaine; });
    var part = function (em, titre, dur, b) { return '<div class="card"><h2 style="margin-top:0">' + em + ' ' + esc(titre) + ' <span class="pill">' + esc(dur) + '</span></h2>' + b + '</div>'; };
    var body = '<p class="hand">' + t('semaine') + ' ' + w.n + ' · ' + esc(w.titre) + '</p><h1>' + t('jour') + ' ' + n + ' : ' + esc(j.titre) + '</h1>' +
      part('🔥', t('rituel_booster'), '3 min', blocks(P.rituel)) +
      part('⚡', t('exercice_flash') + ' : ' + j.flash.titre, '4 min', blocks(j.flash.texte) + (j.flash.outil ? blocks([{ tool: j.flash.outil }]) : '') + (j.flash.respi ? blocks([{ respi: j.flash.respi }]) : '')) +
      part('🎯', t('focus_profond') + ' : ' + j.focus.titre, '19 min', '<h3>' + t('la_theorie') + ' (4 min)</h3>' + blocks(j.focus.theorie) + '<h3>' + t('la_pratique') + ' (15 min)</h3>' + blocks([{ steps: j.focus.pratique }]) + (j.focus.outil ? blocks([{ tool: j.focus.outil }]) : '') + (j.focus.respi ? blocks([{ respi: j.focus.respi }]) : '')) +
      part('⚓', t('ancrage'), '4 min', blocks([j.ancrage])) +
      (j.plus ? '<div class="card note"><h3>➕ ' + t('en_plus_ce_jour') + '</h3>' + blocks(j.plus) + '</div>' : '') +
      (j.approfondir ? '<details><summary>📖 ' + t('approfondir') + '</summary>' + blocks(j.approfondir) + '</details>' : '') +
      (j.liens ? linksHtml(j.liens) : '') +
      '<div class="row c">' + (n > 1 ? '<a class="btn" href="#seance/' + (n - 1) + '">← ' + t('jour') + ' ' + (n - 1) + '</a>' : '') + (n < P.jours.length ? '<a class="btn" href="#seance/' + (n + 1) + '">' + t('jour') + ' ' + (n + 1) + ' →</a>' : '') + '</div>';
    page(t('jour') + ' ' + n, j.titre, body);
  };

  /* ---------- Aujourd'hui ---------- */
  VIEWS.jour = function () {
    var P = D.programme, n = S.prog.jour;
    if (!n) {
      page(t('nav_jour'), '', '<div class="card tape center">' + MASCOT.replace('<svg ', '<svg width="120" height="120" ') + '<h1>' + t('pret_a_commencer') + '</h1>' + blocks(D.ui.debut) + '<button class="btn main big" id="start">' + t('commencer_jour1') + '</button></div>');
      $('start').onclick = function () { S.prog = { jour: 1, debut: todayStr() }; save(); route(); };
      return;
    }
    if (n > P.jours.length) {
      var ES = P.entretien_seances, ei = S.entretienDecal || 0, k = (Math.floor(Date.now() / 864e5) + ei) % ES.length, e = ES[k];
      var ecard = '<div class="card tape"><p class="hand">🧠 ' + t('seance_entretien') + ' · ' + esc(e.titre) + ' <span class="pill">15-20 min</span></p>' +
        '<h3>⚡ ' + esc(e.flash.titre) + '</h3>' + blocks(e.flash.texte) + (e.flash.outil ? blocks([{ tool: e.flash.outil }]) : '') +
        '<h3>🎯 ' + esc(e.exo.titre) + '</h3><p>' + md(e.exo.texte) + '</p><button class="btn" id="eother">🔀 ' + t('autre_seance') + '</button></div>';
      page(t('nav_jour'), t('mode_entretien'), '<div class="card note"><h2 style="margin-top:0">🎉 ' + t('bravo_60') + '</h2>' + blocks(P.entretien) + '</div>' + ecard + todayList(null) + '<button class="btn ghost" id="restart">' + t('recommencer_programme') + '</button>');
      $('eother').onclick = function () { S.entretienDecal = (S.entretienDecal || 0) + 1; save(); route(); };
      bindToday(); $('restart').onclick = function () { ask(t('confirmer_recommencer'), function () { S.prog = { jour: 1, debut: todayStr() }; save(); route(); }); };
      return;
    }
    var j = P.jours.find(function (x) { return x.n === n; });
    page(t('nav_jour'), niceDate(todayStr()), '<h1>' + t('jour') + ' ' + n + ' / ' + P.jours.length + ' : ' + esc(j.titre) + '</h1>' + todayList(j) +
      '<div class="card"><h3>' + t('mon_bilan_du_jour') + '</h3><p class="small muted">' + t('energie_q') + '</p><div class="seg" id="energie">' + [1, 2, 3, 4, 5].map(function (v) { return '<button data-v="' + v + '" aria-pressed="' + (day().energie === v) + '">' + ['😴', '😕', '🙂', '😃', '🤩'][v - 1] + ' ' + v + '</button>'; }).join('') + '</div><p></p>' +
      '<label class="f">' + t('note_du_jour') + '<textarea id="note" placeholder="' + t('note_ph') + '">' + esc(day().note || '') + '</textarea></label><div class="saved" id="saved"></div></div>' +
      rappel(1) + '<button class="btn main big" id="next">✅ ' + t('jai_fini') + '</button><p class="small muted center">' + t('jai_fini_aide') + '</p>' +
      '<details><summary>' + t('changer_de_jour') + '</summary><div class="row"><label class="f">' + t('aller_au_jour') + '<select class="inp" id="setDay">' + P.jours.map(function (x) { return '<option value="' + x.n + '"' + (x.n === n ? ' selected' : '') + '>' + t('jour') + ' ' + x.n + ' : ' + esc(x.titre) + '</option>'; }).join('') + '</select></label></div></details>');
    bindToday();
    document.querySelectorAll('#energie button').forEach(function (b) { b.onclick = function () { var v = Number(b.dataset.v); var d = day(); d.energie = d.energie === v ? undefined : v; save(); document.querySelectorAll('#energie button').forEach(function (x) { x.setAttribute('aria-pressed', String(Number(x.dataset.v) === d.energie)); }); }; });
    var tm; $('note').oninput = function (e) { clearTimeout(tm); tm = setTimeout(function () { day().note = e.target.value; save(); $('saved').textContent = '✔ ' + t('enregistre'); setTimeout(function () { if ($('saved')) $('saved').textContent = ''; }, 1500); }, 500); };
    $('next').onclick = function () { day().done.journee = true; S.prog.jour = n + 1; save(); toast('🎉 ' + t('bravo_jour') + ' ' + n + (LANG === 'fr' ? ' !' : '!')); route(); };
    $('setDay').onchange = function (e) { S.prog.jour = Number(e.target.value); save(); route(); };
  };
  function todayList(j) {
    var d = day().done, wd = new Date().getDay();
    var items = [];
    if (j) {
      items.push(['seance', '🧠 ' + t('ma_seance') + ' (30 min)', j.flash.titre + ' · ' + j.focus.titre, '#seance/' + j.n]);
      items.push(['defi', '🤹 ' + t('defi_cerveau'), D.programme.defi[(j.semaine - 1) % D.programme.defi.length], '#techniques/plasticite']);
    }
    var r = D.respirations.du_jour[wd % D.respirations.du_jour.length];
    items.push(['respi', '🌬️ ' + t('respiration_du_jour'), respiName(r), '#respiration/' + r]);
    var niv = D.bouger.niveaux.find(function (x) { return x.id === S.niveau; }) || D.bouger.niveaux[1];
    items.push(['sport', '🏃 ' + t('bouger_15'), niv.nom + ' : ' + niv.resume, '#niveau/' + niv.id]);
    var menu = menuDuJour();
    items.push(['repas', '🥗 ' + t('manger_doux'), menu, '#manger']);
    items.push(['eau', '💧 ' + t('boire_eau'), t('boire_eau_d'), '#technique/eau']);
    items.push(['soir', '🌙 ' + t('protocole_soir'), t('protocole_soir_d'), '#sommeil']);
    var n = items.filter(function (x) { return d[x[0]]; }).length;
    return '<div class="card"><div class="row" style="justify-content:space-between"><b class="label">' + n + ' / ' + items.length + ' ' + t('faits') + '</b></div><div class="progress" style="margin:6px 0 10px"><span style="width:' + (100 * n / items.length) + '%"></span></div>' +
      items.map(function (x) {
        return '<label class="todo' + (d[x[0]] ? ' done' : '') + '"><input type="checkbox" data-k="' + x[0] + '"' + (d[x[0]] ? ' checked' : '') + '><div><div class="t">' + x[1] + '</div><div class="d">' + md(x[2]) + '</div><a href="' + x[3] + '">' + t('ouvrir') + ' →</a></div></label>';
      }).join('') + '</div>';
  }
  function bindToday() {
    document.querySelectorAll('.todo input').forEach(function (cb) { cb.onchange = function () { var d = day(); if (cb.checked) d.done[cb.dataset.k] = true; else delete d.done[cb.dataset.k]; save(); route(); }; });
  }
  /* Rend cliquables les plats d'un menu écrit à la main (« Poulet rôti + légumes ») quand une recette existe. */
  var STOP = ['de', 'du', 'des', 'la', 'le', 'les', 'et', 'au', 'aux', 'a', 'en', 'd', 'l', 'avec', 'un', 'une', '1', '2', 'the', 'and', 'with', 'of', 'in', 'an'];
  function nzw(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\(.*?\)|\*/g, '').replace(/\b(leger|legere|legers|maison|express|minute|light|homemade|quick|easy)\b/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(function (w) { return w && STOP.indexOf(w) < 0; }); }
  var RIDX = null;
  function findPlat(seg) {
    if (!RIDX) RIDX = D.recettes.liste.map(function (r) { return [r.id, nzw(r.nom), r.plat]; });
    var w = nzw(seg); if (!w.length || /^(pommes? terre|salade verte|pois chiches|haricots verts|riz|pates|semoule|quinoa|pain|oeufs?|potato(es)?|green salad|chickpeas|green beans|rice|pasta|couscous|bread|eggs?)( |$)/.test(w.join(' '))) return null;
    var best = null, bx = 99;
    RIDX.forEach(function (r) { if (w.every(function (x) { return r[1].indexOf(x) >= 0; })) { var ex = r[1].length - w.length; if ((ex === 0 || (r[2] && w.length >= 2 && ex <= 2)) && ex < bx) { bx = ex; best = r[0]; } } });
    return best;
  }
  function linkPlats(txt) { return String(txt).split(/(\s\+\s|,\s)/).map(function (p) { if (/^(\s\+\s|,\s)$/.test(p) || p.indexOf('[') >= 0) return p; var id = findPlat(p); return id ? '[' + p.trim() + '](#recette/' + id + ')' : p; }).join(''); }
  function menuDuJour() {
    var rub = S.regime && S.regime.length ? D.manger.rubriques.find(function (r) { return r.id === S.regime[0]; }) : null;
    var menu = rub ? rub.menu : D.manger.menu_base;
    var wd = (new Date().getDay() + 6) % 7, m = menu[wd];
    if (S.menuSemaine && S.menuSemaine.ids && S.menuSemaine.ids.length >= 2 * wd + 2) { var a = D.recettes.liste.find(function (x) { return x.id === S.menuSemaine.ids[2 * wd]; }), b = D.recettes.liste.find(function (x) { return x.id === S.menuSemaine.ids[2 * wd + 1]; }); if (a && b) return '**' + m[0] + '** · ' + t('midi') + ' : [' + a.nom + '](#recette/' + a.id + ') · ' + t('soir') + ' : [' + b.nom + '](#recette/' + b.id + ')'; }
    return '**' + m[0] + '** · ' + t('midi') + ' : ' + linkPlats(m[1]) + ' · ' + t('soir') + ' : ' + linkPlats(m[2]);
  }

  /* ---------- Respirer ---------- */
  VIEWS.respirer = function (need) {
    var R = D.respirations, cur = need || '';
    var body = '<div style="--c:var(--respirer)" class="doodle">' + icon('respirer', 90) + '</div>' + blocks(R.intro) +
      '<h2>' + t('je_veux') + '</h2><div class="grid3" id="needs">' + R.besoins.map(function (b) { return '<button class="need" data-n="' + b.id + '" aria-pressed="' + (b.id === cur) + '"><span class="em">' + b.em + '</span>' + esc(b.nom) + '</button>'; }).join('') + '</div><div id="rl"></div>' + blocks(R.fin);
    page(t('porte_respirer'), t('porte_respirer_s'), body);
    function draw() {
      var l = R.liste.filter(function (x) { return !cur || x.besoins.indexOf(cur) >= 0; });
      $('rl').innerHTML = '<h2>' + (cur ? t('pour_ca') : t('toutes_respirations')) + '</h2>' + l.map(function (x) {
        return '<a class="item" href="#respiration/' + x.id + '"><span class="em">' + x.em + '</span><div><b>' + esc(x.nom) + '</b><span class="d">' + esc(x.resume) + '</span><div class="tags"><span class="tag">⏱ ' + esc(x.duree) + '</span>' + preuve(x.preuve) + (x.precautions ? '<span class="tag">⚠️ ' + t('precautions') + '</span>' : '') + '</div></div><span class="go">→</span></a>';
      }).join('');
    }
    document.querySelectorAll('#needs button').forEach(function (b) { b.onclick = function () { cur = cur === b.dataset.n ? '' : b.dataset.n; document.querySelectorAll('#needs button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.n === cur)); }); draw(); }; });
    draw();
  };
  VIEWS.respiration = function (id) {
    var x = D.respirations.liste.find(function (y) { return y.id === id; });
    if (!x) return VIEWS.respirer();
    var calme = x.id === 'retour-calme';
    var body = '<div class="card tape" style="--tape:var(--respirer)"><h1>' + x.em + ' ' + esc(x.nom) + '</h1><div class="tags"><span class="tag">⏱ ' + esc(x.duree) + '</span>' + preuve(x.preuve) + '</div><p class="hand">' + md(x.resume) + '</p></div>' +
      (x.precautions ? blocks([{ warn: x.precautions, titre: t('avant_de_commencer') }]) : '') +
      '<h2>' + t('comment_faire') + '</h2>' + blocks([{ steps: x.etapes }]) +
      (x.guide ? '<div class="card" id="bcard" style="--c:var(--respirer)"><button class="btn small fsx" id="fsx" hidden>✕ ' + t('quitter_plein_ecran') + '</button><div class="breath"><div class="orb" id="orb"><span id="orbT">' + t('pret') + '</span></div><div class="phase" id="ph"></div><div class="counter" id="cnt">' + esc(x.guide.info || '') + '</div>' +
        (calme ? '<label class="f" style="max-width:280px">' + t('blocage_duree') + '<select class="inp" id="hold">' + [10, 15, 20, 25, 30].map(function (s) { return '<option' + (S.respi.calme === s ? ' selected' : '') + ' value="' + s + '">' + s + ' s</option>'; }).join('') + '</select></label>' : '') +
        (x.guide.tours_choix ? '<div class="seg" id="tours">' + x.guide.tours_choix.map(function (n) { return '<button data-t="' + n + '" aria-pressed="' + (n === x.guide.tours) + '">' + n + ' ' + esc(((x.guide.unite || t('tour')).toLowerCase() + (n > 1 ? 's' : ''))) + '</button>'; }).join('') + '</div>' : '') +
        '<label class="row small"><input type="checkbox" id="snd" checked style="width:20px;height:20px"> ' + t('guidage_sonore') + '</label>' +
        '<div class="row c"><button class="btn main" id="go">▶ ' + t('commencer') + '</button><button class="btn" id="stop" hidden>■ ' + t('arreter') + '</button><button class="btn ghost small" id="blk">⬛ ' + t('ecran_noir') + '</button></div></div></div>' : '') +
      '<h2>' + t('pourquoi_ca_marche') + '</h2>' + blocks([x.pourquoi]) + (x.plus ? blocks(x.plus) : '') + (x.attention ? blocks([{ warn: x.attention }]) : '') + (x.liens ? linksHtml(x.liens) : '');
    page(x.nom, t('porte_respirer'), body);
    if (!x.guide) return;
    var tours = x.guide.tours;
    if ($('tours')) $('tours').querySelectorAll('button').forEach(function (b) { b.onclick = function () { tours = Number(b.dataset.t); $('tours').querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', String(y === b)); }); }; });
    if ($('hold')) $('hold').onchange = function (e) { S.respi.calme = Number(e.target.value); save(); };
    $('blk').onclick = blackout;
    var timer = null;
    function fsOn() { var c = $('bcard'); if (!c) return; c.classList.add('fs'); $('fsx').hidden = false; try { if (c.requestFullscreen) c.requestFullscreen().catch(function () { }); else if (c.webkitRequestFullscreen) c.webkitRequestFullscreen(); } catch (e) { } }
    function fsOff() { var c = $('bcard'); if (c) c.classList.remove('fs'); if ($('fsx')) $('fsx').hidden = true; try { if (document.fullscreenElement) document.exitFullscreen(); else if (document.webkitFullscreenElement) document.webkitExitFullscreen(); } catch (e) { } }
    $('fsx').onclick = function () { stop(t('arretee')); fsOff(); };
    document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && $('bcard') && $('bcard').classList.contains('fs')) { $('bcard').classList.remove('fs'); $('fsx').hidden = true; } });
    function stop(msg) { clearTimeout(timer); timer = null; $('go').hidden = false; $('stop').hidden = true; var o = $('orb'); if (o) { o.style.transitionDuration = '1s'; o.style.transform = 'scale(.55)'; $('orbT').textContent = t('pret'); $('ph').textContent = msg || ''; } }
    onLeave(function () { clearTimeout(timer); fsOff(); });
    $('stop').onclick = function () { stop(t('arretee')); fsOff(); };
    $('go').onclick = function () {
      audio();
      var seq = [], total = tours + (x.guide.ensuite ? x.guide.ensuite.tours : 0);
      function addSeq(phases, n, off) { for (var r = 1; r <= n; r++) phases.forEach(function (p) {
        var s = p[1]; if (p[0] === 'hold' && calme) s = S.respi.calme;
        seq.push({ k: p[0], s: s, txt: p[2], r: r + off });
      }); }
      addSeq(x.guide.phases, tours, 0);
      if (x.guide.ensuite) addSeq(x.guide.ensuite.phases, x.guide.ensuite.tours, tours);
      var i = 0; $('go').hidden = true; $('stop').hidden = false; fsOn();
      (function step() {
        if (i >= seq.length) { stop('✔ ' + t('termine')); day().done.respi = true; save(); setTimeout(fsOff, 2500); return; }
        var p = seq[i++], o = $('orb'); if (!o) return;
        var isIn = p.k === 'in', isOut = p.k === 'out' || p.k === 'out2', isHold = /^hold/.test(p.k);
        var ha = isOut && p.s < 1.2; o.classList.toggle('ha', ha);
        o.style.transitionDuration = ha ? '.12s' : Math.max(.3, p.s) + 's';
        if (isIn) o.style.transform = 'scale(1)'; else if (p.k === 'out') o.style.transform = ha ? 'scale(.5)' : 'scale(.55)'; else if (p.k === 'out2') o.style.transform = ha ? 'scale(.32)' : 'scale(.45)'; else if (p.k === 'pause') o.style.transform = 'scale(.7)';
        $('orbT').textContent = ha ? t('ha') : isIn ? t('inspire') : isOut ? t('expire') : isHold ? t('bloque') + ' ' + Math.round(p.s) + ' s' : t('respire');
        $('ph').textContent = p.txt;
        $('cnt').textContent = (x.guide.unite || t('tour')) + ' ' + p.r + ' / ' + total;
        if (ha) { if ($('snd').checked) haSound(p.k === 'out2'); try { if (navigator.vibrate) navigator.vibrate(140); } catch (e) { } }
        else if ($('snd').checked) tone(isIn ? 440 : isOut ? (p.k === 'out2' ? 262 : 294) : isHold ? 349 : 392, Math.min(1.2, Math.max(.25, p.s * .6)), p.s < 1.5 ? .15 : .08);
        timer = setTimeout(step, p.s * 1000);
      })();
    };
  };
  function blackout() { var b = document.createElement('div'); b.id = 'black'; b.title = t('toucher_pour_revenir'); b.onclick = function () { b.remove(); }; document.body.appendChild(b); }

  /* ---------- Son ---------- */
  var AC = null;
  function audio() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) { AC = null; } }
  function haSound(second) { if (!AC) return; try { var t0 = AC.currentTime, n = Math.floor(AC.sampleRate * .28), buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); var src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); src.buffer = buf; f.type = 'bandpass'; f.frequency.value = second ? 900 : 700; f.Q.value = .8; src.connect(f); f.connect(g); g.connect(AC.destination); g.gain.setValueAtTime(.9, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + .28); src.start(t0); var o = AC.createOscillator(), g2 = AC.createGain(); o.type = 'square'; o.frequency.setValueAtTime(second ? 200 : 170, t0); o.frequency.exponentialRampToValueAtTime(80, t0 + .2); o.connect(g2); g2.connect(AC.destination); g2.gain.setValueAtTime(.25, t0); g2.gain.exponentialRampToValueAtTime(.0001, t0 + .22); o.start(t0); o.stop(t0 + .25); } catch (e) { } }
  function tone(f, dur, vol) { if (!AC) return; try { var o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(AC.destination); var t0 = AC.currentTime; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol || .08, t0 + .08); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.start(t0); o.stop(t0 + dur + .05); } catch (e) { } }

  /* ---------- Sommeil ---------- */
  VIEWS.sommeil = function () {
    var Z = D.sommeil;
    var body = '<div style="--c:var(--sommeil)" class="doodle">' + icon('sommeil', 90) + '</div>' + blocks(Z.intro) +
      '<h2>🌙 ' + t('ce_soir_etapes') + '</h2>' + Z.protocole.map(function (s, i) {
        return '<div class="card' + (i % 2 ? ' alt' : '') + '"><h3>' + (i + 1) + '. ' + esc(s.titre) + ' <span class="pill">' + esc(s.duree) + '</span></h3>' + blocks(s.texte) + (s.outil ? blocks([{ tool: s.outil }]) : '') + (s.respi ? blocks([{ respi: s.respi }]) : '') + '</div>';
      }).join('') +
      '<div class="row c"><button class="btn" id="blk">⬛ ' + t('ecran_noir') + '</button></div>' +
      '<h2>📆 ' + t('six_semaines_sommeil') + '</h2>' + blocks([{ table: Z.semaines }]) +
      '<h2>💡 ' + t('astuces_sommeil') + '</h2>' + Z.astuces.map(function (a) { return '<details><summary>' + esc(a.titre) + '</summary>' + blocks(a.texte) + '</details>'; }).join('') +
      blocks(Z.fin);
    page(t('porte_sommeil'), t('porte_sommeil_s'), body);
    $('blk').onclick = blackout;
  };

  /* ---------- Manger ---------- */
  VIEWS.manger = function () {
    var M = D.manger;
    var tiles = [['#recettes', '🍲', t('les_recettes'), t('voir_les_recettes').replace('{n}', allRecipes().length)], ['#menus', '🗓️', t('menus_titre'), t('menus_d')], ['#ajouter-recette', '✍️', t('ajouter_recette'), t('ajouter_d')], ['#conseils', '🩺', t('conseils_titre'), t('conseils_d')], ['#astuces', '💡', t('astuces_titre'), t('astuces_d')], ['#grand-mere', '👵', t('gm_titre'), t('gm_d')]];
    var body = '<div style="--c:var(--manger)" class="doodle">' + icon('manger', 90) + '</div>' +
      '<div class="bigtiles">' + tiles.map(function (a) { return '<a class="bigtile" href="' + a[0] + '"><span class="em">' + a[1] + '</span><b>' + a[2] + '</b><span class="d">' + a[3] + '</span></a>'; }).join('') + '</div>' +
      dicton() + blocks(M.intro) +
      '<h2>' + t('mon_profil_alimentaire') + '</h2><p class="small muted">' + t('profil_alim_aide') + '</p><div class="chips" id="reg">' + M.rubriques.map(function (r) { return '<button class="chip" data-r="' + r.id + '" aria-pressed="' + (S.regime.indexOf(r.id) >= 0) + '">' + r.em + ' ' + esc(r.nom) + '</button>'; }).join('') + '</div>' +
      '<a class="item" href="#suivi/imc"><span class="em">⚖️</span><div><b>' + t('imc_titre') + '</b><span class="d">' + t('imc_d') + '</span></div><span class="go">→</span></a>' +
      '<h2>' + t('les_rubriques') + '</h2>' + M.rubriques.map(function (r) { return '<a class="item" href="#rubrique/' + r.id + '"><span class="em">' + r.em + '</span><div><b>' + esc(r.nom) + '</b><span class="d">' + esc(r.resume) + '</span></div><span class="go">→</span></a>'; }).join('') +
      rappel(2);
    page(t('porte_manger'), t('porte_manger_s'), body);
    document.querySelectorAll('#reg button').forEach(function (b) { b.onclick = function () { var id = b.dataset.r, i = S.regime.indexOf(id); if (i >= 0) S.regime.splice(i, 1); else S.regime.push(id); save(); b.setAttribute('aria-pressed', String(i < 0)); }; });
  };
  function dicton() { var L = D.manger.dictons || []; if (!L.length) return ''; var d = L[Math.floor(Date.now() / 864e5) % L.length]; return '<div class="card tape dicton" style="--tape:var(--manger)"><p class="hand">« ' + esc(d.t) + ' »</p><p class="small muted">' + t('dicton') + ' · ' + esc(d.o) + '</p></div>'; }
  /* Menus de la semaine : menu de base ou menu d'une rubrique (goutte, diabète…). */
  VIEWS.menus = function (id) {
    var M = D.manger, ex = (S.exclus || []).slice(), sel = id ? [id] : (S.menuSemaine && Array.isArray(S.menuSemaine.r) ? S.menuSemaine.r.slice() : (S.regime || []).slice());
    var opts = M.rubriques.map(function (r) { return [r.id, r.em, r.court || r.nom]; });
    var body = '<p>' + t('menus_aide') + '</p><div class="chips" id="mn">' + opts.map(function (o) { return '<button class="chip" data-m="' + o[0] + '" aria-pressed="' + (sel.indexOf(o[0]) >= 0) + '">' + o[1] + ' ' + esc(o[2]) + '</button>'; }).join('') + '</div>' + exclChips(ex, 'mex') +
      '<button class="btn main" id="mnew">🔀 ' + t('menu_autre') + '</button><div id="ml"></div>' + blocks([{ note: t('menus_note') }]);
    page(t('menus_titre'), t('porte_manger'), body);
    function byId(i) { return allRecipes().find(function (x) { return x.id === i; }); }
    function gen() {
      var pool = D.recettes.liste.filter(function (x) { return x.plat && sel.every(function (g) { return x.tags.indexOf(g) >= 0; }) && exclOk(x, ex); });
      for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), k = pool[i]; pool[i] = pool[j]; pool[j] = k; }
      S.menuSemaine = { r: sel.slice(), x: ex.slice(), ids: pool.slice(0, 14).map(function (x) { return x.id; }) }; S.courses = []; save();
    }
    function rayon(s) {
      s = s.toLowerCase();
      var R = [['🥩', /chicken|beef|pork|lamb|turkey|duck|\bham\b|bacon|sausage|meat|mince|fish|salmon|\bcod\b|tuna|prawn|shrimp|\beggs?\b|poulet|bœuf|boeuf|porc|agneau|veau|dinde|canard|jambon|lard|saucisse|chorizo|viande|steak|merguez|kefta|haché|filet de|cuisse|escalope|poisson|saumon|cabillaud|thon|crevette|moule|calamar|sardine|maquereau|truite|lieu|colin|merlu|dorade|bar |sole|lotte|morue|œuf|oeuf|tofu|tempeh|seitan/],
        ['🧀', /milk|yogurt|yoghurt|cheese|cream|butter|lait|yaourt|fromage|crème|creme|beurre|feta|mozzarella|parmesan|ricotta|chèvre|emmental|comté|gruyère|brocciu|skyr|labneh/],
        ['🥕', /onion|garlic|shallot|tomato|carrot|courgette|zucchini|aubergine|eggplant|pepper|cabbage|lettuce|spinach|leek|celery|cucumber|green beans|broccoli|mushroom|potato|squash|pumpkin|beetroot|lemon|lime|orange|apple|pear|banana|fruit|herb|parsley|coriander|cilantro|mint|basil|chives|dill|thyme|rosemary|ginger|salad|vegetable|oignon|ail|échalote|tomate|carotte|courgette|aubergine|poivron|chou|salade|épinard|poireau|céleri|concombre|haricots verts|brocoli|champignon|pomme de terre|pommes de terre|patate|courge|potiron|betterave|navet|radis|fenouil|petits pois|fève|avocat|citron|orange|pomme|poire|banane|fruit|mangue|ananas|herbe|persil|coriandre|menthe|basilic|ciboulette|aneth|thym|romarin|gingembre|piment frais|salade|roquette|cresson|maïs|gombo|légume/]];
      for (var i = 0; i < R.length; i++) if (R[i][1].test(s)) return i;
      return 3;
    }
    function draw() {
      if (!S.menuSemaine || !Array.isArray(S.menuSemaine.r) || S.menuSemaine.r.join() !== sel.join() || (S.menuSemaine.x || []).join() !== ex.join() || !S.menuSemaine.ids.every(byId)) gen();
      var ids = S.menuSemaine.ids, jours = t('jours_semaine').split(','), r = sel.length === 1 ? M.rubriques.find(function (x) { return x.id === sel[0]; }) : null;
      if (ids.length < 14) { $('ml').innerHTML = '<div class="empty">' + t('menu_trop_filtre').replace('{n}', ids.length) + '</div>'; if (!ids.length) return; }
      function cell(i) { var x = byId(ids[i]); return x ? '<a href="#recette/' + x.id + '">' + x.em + ' ' + esc(x.nom) + '</a>' : '—'; }
      var rows = jours.map(function (j, d) { return '<tr><td><b>' + esc(j) + '</b></td><td>' + cell(2 * d) + '</td><td>' + cell(2 * d + 1) + '</td></tr>'; }).join('');
      var cnt = {}, ordre = [];
      ids.forEach(function (i) { var x = byId(i); if (x) x.ingredients.forEach(function (g) { var k = g.trim(); if (!cnt[k]) { cnt[k] = 0; ordre.push(k); } cnt[k]++; }); });
      var noms = [t('rayon_frais'), t('rayon_cremerie'), t('rayon_legumes'), t('rayon_epicerie')], icons = ['🥩', '🧀', '🥕', '🥫'], groupes = [[], [], [], []];
      ordre.forEach(function (k) { groupes[rayon(k)].push(k); });
      var ch = S.courses || [], n = 0;
      var liste = [2, 0, 1, 3].map(function (g) { if (!groupes[g].length) return ''; return '<h4>' + icons[g] + ' ' + noms[g] + '</h4>' + groupes[g].map(function (k) { var id = 'c' + (n++); return '<label class="chk"><input type="checkbox" data-k="' + esc(k) + '"' + (ch.indexOf(k) >= 0 ? ' checked' : '') + '> ' + esc(k) + (cnt[k] > 1 ? ' <b>×' + cnt[k] + '</b>' : '') + '</label>'; }).join(''); }).join('');
      $('ml').innerHTML = (ids.length < 14 ? $('ml').innerHTML : '') + '<div class="scroll"><table class="tbl"><thead><tr><th>' + t('jour') + '</th><th>' + t('midi') + '</th><th>' + t('soir') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<details class="card" open><summary><b>🛒 ' + t('courses_titre') + ' (' + ordre.length + ')</b></summary><p class="small muted">' + t('courses_aide') + '</p>' + liste +
        '<p><button class="btn" id="cshare">📋 ' + t('courses_partager') + '</button> <span id="cok" class="small"></span></p></details>' +
        (r && r.petitdej ? '<h3>☕ ' + t('petits_dejeuners') + '</h3>' + blocks([{ ul: r.petitdej }]) : '') +
        (r ? '<a class="btn" href="#rubrique/' + r.id + '">' + r.em + ' ' + t('tout_sur') + ' ' + esc(r.nom) + ' →</a>' : '');
      document.querySelectorAll('#ml input[type=checkbox]').forEach(function (c) { c.onchange = function () { var k = c.dataset.k, a = S.courses || (S.courses = []), p = a.indexOf(k); if (c.checked && p < 0) a.push(k); if (!c.checked && p >= 0) a.splice(p, 1); save(); }; });
      $('cshare').onclick = function () {
        var txt = '🛒 ' + t('courses_titre') + '\n' + [2, 0, 1, 3].map(function (g) { return groupes[g].filter(function (k) { return (S.courses || []).indexOf(k) < 0; }).map(function (k) { return '- ' + k + (cnt[k] > 1 ? ' ×' + cnt[k] : ''); }).join('\n'); }).filter(Boolean).join('\n');
        if (navigator.share) navigator.share({ title: t('courses_titre'), text: txt }).catch(function () { });
        else try { navigator.clipboard.writeText(txt).then(function () { $('cok').textContent = '✓ ' + t('copie'); }); } catch (e) { }
      };
    }
    document.querySelectorAll('#mn button').forEach(function (b) { b.onclick = function () { var k = b.dataset.m, i = sel.indexOf(k); if (i >= 0) sel.splice(i, 1); else sel.push(k); b.setAttribute('aria-pressed', String(i < 0)); gen(); draw(); }; });
    bindExcl('mex', ex, function () { gen(); draw(); });
    $('mnew').onclick = function () { gen(); draw(); };
    draw();
  };
  VIEWS.astuces = function () {
    var A = D.manger.astuces_cuisine || [];
    var body = '<p>' + t('astuces_intro') + '</p>' + A.map(function (c, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary>' + c.em + ' ' + esc(c.titre) + ' (' + c.liste.length + ')</summary>' + blocks([{ ul: c.liste }]) + '</details>'; }).join('') +
      '<div class="card note"><h3 style="margin-top:0">💌 ' + t('astuce_envoyer') + '</h3><p>' + t('astuce_envoyer_d') + '</p><a class="btn main" href="mailto:jptdev34@gmail.com?subject=' + encodeURIComponent(t('mail_astuce')) + '">✉️ ' + t('envoyer') + '</a></div>';
    page(t('astuces_titre'), t('porte_manger'), body);
  };
  VIEWS['grand-mere'] = function (tab) {
    var G = D.manger.grand_mere, cur = tab || 'alicaments';
    var tabs = [['alicaments', '🥦', t('gm_alicaments')], ['remedes', '🍯', t('gm_remedes')], ['astuces', '🏠', t('gm_astuces')], ['mythes', '❌', t('gm_mythes')]];
    var body = blocks([{ note: G.intro }]) + '<div class="chips" id="gmt">' + tabs.map(function (x) { return '<button class="chip" data-t="' + x[0] + '" aria-pressed="' + (x[0] === cur) + '">' + x[1] + ' ' + x[2] + '</button>'; }).join('') + '</div><div id="gmc"></div>' +
      '<h3>🔗 ' + t('gm_sites') + '</h3>' + blocks([{ ul: G.liens }]);
    page(t('gm_titre'), t('porte_manger'), body);
    function draw() {
      var h = '';
      if (cur === 'alicaments') h = G.alicaments.map(function (a, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary>' + a.em + ' ' + esc(a.nom) + '</summary>' + (a.quoi ? '<p>' + esc(a.quoi) + '</p>' : '') + '<h3>✅ ' + t('gm_bon') + '</h3>' + blocks([{ ul: a.bon }]) + (a.limiter ? '<h3>⚖️ ' + t('gm_limiter') + '</h3>' + blocks([{ ul: a.limiter }]) : '') + '<h3>⛔ ' + t('gm_mauvais') + '</h3>' + blocks([{ ul: a.mauvais }]) + (a.crise ? '<h3>🆘 ' + t('gm_crise') + '</h3>' + blocks([{ ul: a.crise }]) : '') + blocks([{ warn: a.note }]) + '</details>'; }).join('');
      else if (cur === 'remedes') h = G.remedes.map(function (r) { return '<details><summary>' + esc(r.nom) + ' <span class="small muted">· ' + esc(r.pour) + '</span></summary><p>' + md(r.comment) + '</p><p><b>🔬 ' + t('gm_preuve') + ' :</b> ' + esc(r.preuve) + '</p>' + blocks([{ warn: r.attention }]) + '</details>'; }).join('');
      else if (cur === 'astuces') h = G.astuces.map(function (c) { return '<h3>' + c.em + ' ' + esc(c.titre) + '</h3>' + blocks([{ ul: c.liste }]); }).join('');
      else h = blocks([{ ul: G.mythes }]);
      $('gmc').innerHTML = h;
    }
    document.querySelectorAll('#gmt button').forEach(function (b) { b.onclick = function () { cur = b.dataset.t; document.querySelectorAll('#gmt button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.t === cur)); }); draw(); }; });
    draw();
  };
  /* Conseils diététiques : les bases du régime doux + se faire accompagner. */
  VIEWS.conseils = function () {
    var M = D.manger;
    var body = blocks([{ note: t('conseils_note') }]) +
      M.sections.map(function (s) { return '<details><summary>' + s.em + ' ' + esc(s.titre) + '</summary>' + blocks(s.texte) + '</details>'; }).join('') +
      blocks(M.fin) + linksHtml(M.liens);
    page(t('conseils_titre'), t('porte_manger'), body);
  };
  VIEWS.rubrique = function (id) {
    var r = D.manger.rubriques.find(function (x) { return x.id === id; });
    if (!r) return VIEWS.manger();
    var recs = allRecipes().filter(function (x) { return x.tags.indexOf(r.id) >= 0; });
    var body = '<div class="card tape" style="--tape:var(--manger)"><h1>' + r.em + ' ' + esc(r.nom) + '</h1><p class="hand">' + md(r.resume) + '</p></div>' + blocks(r.texte) +
      (r.attention ? blocks([{ warn: r.attention }]) : '') +
      '<h2>🗓️ ' + t('menu_7_jours') + '</h2><div class="scroll"><table class="tbl"><thead><tr><th>' + t('jour') + '</th><th>' + t('midi') + '</th><th>' + t('soir') + '</th></tr></thead><tbody>' + r.menu.map(function (m) { return '<tr><td><b>' + esc(m[0]) + '</b></td><td>' + md(linkPlats(m[1])) + '</td><td>' + md(linkPlats(m[2])) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      (r.petitdej ? '<h3>☕ ' + t('petits_dejeuners') + '</h3>' + blocks([{ ul: r.petitdej }]) : '') +
      '<h2>🍲 ' + t('recettes_adaptees') + ' (' + recs.length + ')</h2>' + recs.map(recItem).join('') + (r.liens ? linksHtml(r.liens) : '');
    page(r.nom, t('porte_manger'), body);
  };
  function recItem(x) { return '<a class="item" href="#recette/' + x.id + '"><span class="em">' + x.em + '</span><div><b>' + esc(x.nom) + '</b><span class="d">' + esc(x.pays || x.origine) + ' · ' + esc(x.temps) + ' · ' + x.portions + ' ' + t('portions') + '</span><div class="tags">' + (x.decouverte ? '<span class="tag on">✨ ' + t('decouverte') + '</span>' : '') + x.tags.map(function (g) { var rb = D.manger.rubriques.find(function (r) { return r.id === g; }); return rb ? '<span class="tag">' + rb.em + ' ' + esc(rb.court || rb.nom) + '</span>' : ''; }).join('') + '</div></div><span class="go">→</span></a>'; }
  /* Exclusions : retire automatiquement les recettes qui contiennent ce qu'on ne veut pas. */
  var EXCL = [['porc', '🐷', /porc|jambon|lard|bacon|saucisse|saucisson|chorizo|pancetta|coppa|figatell|lonzu|andouill|boudin|rillette|chipolata|knack|merguez de porc|travers|échine|pork|ham|bacon|sausage|salami|prosciutto|pancetta|lard|gelatin|chorizo|gélatine|saindoux|speck|prosciutto|mortadelle|salami|pepperoni|cervelas|morteau|montbéliard|porchetta|cochon|rillons|grattons|jamón|guanciale|nduja|serrano|knacki|chashu|char siu|tonkatsu/],
    ['poisson', '🐟', /poisson|saumon|thon|cabillaud|morue|bacalhau|colin|lieu|merlu|sardine|maquereau|anchois|hareng|truite|dorade|daurade|bar |sole|lotte|raie|églefin|haddock|crevette|gambas|moule|calamar|seiche|poulpe|crabe|homard|langoust|saint-jacques|huître|fish|salmon|tuna|cod|haddock|prawn|shrimp|mussel|squid|octopus|crab|lobster|scallop|oyster|clam|anchov|sardine|mackerel|herring|trout|sea bass|bream|fish sauce|palourde|coque|bulot|surimi|nuoc|nước mắm|sauce poisson|bonite|dashi/],
    ['lactose', '🥛', /(^|[^a-z])lait(?! de coco| d'amande| d'avoine| de soja| végétal)|crème(?! de coco)|beurre(?! de cacahuète| d'amande)|fromage|yaourt(?! de soja| végétal)|parmesan|mozzarella|feta|ricotta|chèvre|emmental|comté|gruyère|brocciu|mascarpone|skyr|labneh|ghee|paneer|halloumi|roquefort|milk(?! of coco|, coconut)|cheese|butter(?!nut)|cream(?! of coconut)|yogurt|yoghurt|camembert|reblochon|cheddar|béchamel/],
    ['oeufs', '🥚', /œuf|oeuf|mayonnaise|\begg/],
    ['alcool', '🍷', /vin |vin$|vin blanc|vin rouge|bière|cidre|rhum|cognac|calvados|porto|whisky|vodka|liqueur|kirsch|marsala|madère|pastis|saké|mirin|champagne|armagnac|grand marnier|cointreau|amaretto|wine|beer|cider|rum|brandy|whisky|liqueur|sake|sherry/],
    ['noix', '🥜', /noix|noisette|amande|cacahuète|arachide|pistache|cajou|pignon|pécan|macadamia|praline|praliné|nougat|frangipane|walnut|hazelnut|almond|peanut|pistachio|cashew|pine nut|pecan|\bnuts?\b/]];
  function exclOk(x, ex) { if (!ex || !ex.length) return true; var txt = ((x.ingredients || []).join(' | ') + ' | ' + x.nom).toLowerCase(); return ex.every(function (k) { var e = EXCL.find(function (z) { return z[0] === k; }); return !e || !e[2].test(txt); }); }
  function exclChips(ex, id) { return '<p class="label">' + t('sans_titre') + '</p><div class="chips" id="' + id + '">' + EXCL.map(function (e) { return '<button class="chip" data-x="' + e[0] + '" aria-pressed="' + (ex.indexOf(e[0]) >= 0) + '">🚫 ' + e[1] + ' ' + t('sans_' + e[0]) + '</button>'; }).join('') + '</div>'; }
  function bindExcl(id, ex, cb) { document.querySelectorAll('#' + id + ' button').forEach(function (b) { b.onclick = function () { var k = b.dataset.x, i = ex.indexOf(k); if (i >= 0) ex.splice(i, 1); else ex.push(k); b.setAttribute('aria-pressed', String(i < 0)); S.exclus = ex.slice(); save(); cb(); }; }); }
  function allRecipes() { return D.recettes.liste.concat((S.mesRecettes || []).map(function (r) { return Object.assign({ perso: true, em: '✍️' }, r); })); }
  function paysList() { var o = {}; allRecipes().forEach(function (x) { if (x.pays) o[x.pays] = (o[x.pays] || 0) + 1; }); return Object.keys(o).sort(function (a, b) { return a.localeCompare(b, LANG); }).map(function (k) { return [k, o[k]]; }); }
  VIEWS.recettes = function () {
    var sel = S.regime.slice(), pays = '', mine = false, dec = false, ex = (S.exclus || []).slice();
    var body = '<a class="btn main" href="#ajouter-recette">✍️ ' + t('ajouter_recette') + '</a>' +
      '<p>' + t('filtres_aide') + '</p><div class="chips" id="flt">' + D.manger.rubriques.map(function (r) { return '<button class="chip" data-r="' + r.id + '" aria-pressed="' + (sel.indexOf(r.id) >= 0) + '">' + r.em + ' ' + esc(r.court || r.nom) + '</button>'; }).join('') + '</div>' +
      exclChips(ex, 'rex') + '<div class="row"><label class="f" style="flex:1;min-width:150px">🌍 ' + t('par_pays') + '<select class="inp" id="pays"><option value="">' + t('tous_les_pays') + '</option>' + paysList().map(function (p) { return '<option value="' + esc(p[0]) + '">' + esc(p[0]) + ' (' + p[1] + ')</option>'; }).join('') + '</select></label>' +
      '<button class="chip" id="mine" aria-pressed="false" style="align-self:end">✍️ ' + t('mes_recettes') + '</button><button class="chip" id="dec" aria-pressed="false" style="align-self:end">✨ ' + t('decouvertes') + '</button></div>' +
      '<input class="inp" id="q" placeholder="🔎 ' + t('chercher_recette') + '"><div id="rl"></div>';
    page(t('les_recettes'), t('porte_manger'), dicton() + body);
    function draw() {
      var q = ($('q').value || '').toLowerCase();
      var l = allRecipes().filter(function (x) { return (!mine || x.perso) && (!dec || x.decouverte) && (!pays || x.pays === pays) && sel.every(function (g) { return (x.tags || []).indexOf(g) >= 0; }) && exclOk(x, ex) && (!q || (x.nom + ' ' + (x.ingredients || []).join(' ') + ' ' + (x.pays || '')).toLowerCase().indexOf(q) >= 0); });
      $('rl').innerHTML = '<p class="label">' + l.length + ' ' + t('recettes') + '</p>' + (l.map(recItem).join('') || '<div class="empty">' + t('aucune_recette') + '</div>');
    }
    document.querySelectorAll('#flt button').forEach(function (b) { b.onclick = function () { var id = b.dataset.r, i = sel.indexOf(id); if (i >= 0) sel.splice(i, 1); else sel.push(id); b.setAttribute('aria-pressed', String(i < 0)); draw(); }; });
    bindExcl('rex', ex, draw);
    $('pays').onchange = function () { pays = $('pays').value; draw(); };
    $('dec').onclick = function () { dec = !dec; $('dec').setAttribute('aria-pressed', String(dec)); draw(); };
    $('mine').onclick = function () { mine = !mine; $('mine').setAttribute('aria-pressed', String(mine)); draw(); };
    $('q').oninput = draw; draw();
  };
  /* Ajouter sa propre recette : elle reste sur l'appareil, et on peut l'envoyer au créateur pour qu'elle soit ajoutée pour tout le monde. */
  var PAYS_FR = ['France', 'Espagne', 'Italie', 'Portugal', 'Grèce', 'Maroc', 'Algérie', 'Tunisie', 'Liban', 'Turquie', 'Sénégal', 'Côte d’Ivoire', 'Cameroun', 'Antilles', 'Réunion', 'Inde', 'Chine', 'Japon', 'Corée', 'Vietnam', 'Thaïlande', 'Mexique', 'Brésil', 'Pérou', 'États-Unis', 'Royaume-Uni', 'Allemagne', 'Belgique', 'Suisse', 'Pologne', 'Russie', 'Monde'];
  function paysListe() { return (D.ui && D.ui.pays_liste) || PAYS_FR; }
  VIEWS['ajouter-recette'] = function (eid) {
    var x = eid ? (S.mesRecettes || []).find(function (r) { return r.id === eid; }) : null;
    var pl = paysListe().concat(paysList().map(function (p) { return p[0]; })).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(function (a, b) { return a.localeCompare(b, LANG); });
    var body = blocks(D.manger.ajout_aide || []) + '<div class="card tape"><div class="fields">' +
      '<label class="f">' + t('nom_recette') + '<input class="inp" id="rn" maxlength="60" value="' + esc(x ? x.nom : '') + '"></label>' +
      '<label class="f">🌍 ' + t('pays_origine') + '<select class="inp" id="rp">' + pl.map(function (p) { return '<option' + ((x ? x.pays : 'France') === p ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join('') + '</select></label>' +
      '<label class="f">⏱ ' + t('temps') + '<input class="inp" id="rt" placeholder="30 min" value="' + esc(x ? x.temps : '') + '"></label>' +
      '<label class="f">🍽️ ' + t('portions') + '<input class="inp" type="number" min="1" max="20" id="rpo" value="' + (x ? x.portions : 2) + '"></label></div>' +
      '<p class="label">' + t('convient_pour') + '</p><div class="chips" id="rtg">' + D.manger.rubriques.map(function (r) { return '<button class="chip" data-r="' + r.id + '" aria-pressed="' + (x && x.tags.indexOf(r.id) >= 0) + '">' + r.em + ' ' + esc(r.court || r.nom) + '</button>'; }).join('') + '</div>' +
      '<label class="f">🛒 ' + t('ingredients_ligne') + '<textarea class="inp" id="ri" rows="6">' + esc(x ? x.ingredients.join('\n') : '') + '</textarea></label>' +
      '<label class="f">👩‍🍳 ' + t('etapes_ligne') + '<textarea class="inp" id="re" rows="6">' + esc(x ? x.etapes.join('\n') : '') + '</textarea></label>' +
      '<p></p><button class="btn main" id="rsave">✔ ' + t('enregistrer') + '</button></div>';
    page(t('ajouter_recette'), t('les_recettes'), body);
    $('rtg').querySelectorAll('button').forEach(function (b) { b.onclick = function () { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); }; });
    $('rsave').onclick = function () {
      var lines = function (id) { return $(id).value.split('\n').map(function (l) { return l.trim(); }).filter(Boolean); };
      var r = { id: x ? x.id : 'r' + Date.now().toString(36), nom: $('rn').value.trim(), pays: $('rp').value, origine: $('rp').value, temps: $('rt').value.trim() || '?', portions: Number($('rpo').value) || 2,
        tags: Array.prototype.filter.call($('rtg').querySelectorAll('button'), function (b) { return b.getAttribute('aria-pressed') === 'true'; }).map(function (b) { return b.dataset.r; }), ingredients: lines('ri'), etapes: lines('re') };
      if (!r.nom || !r.ingredients.length || !r.etapes.length) return toast(t('recette_incomplete'));
      S.mesRecettes = (S.mesRecettes || []).filter(function (y) { return y.id !== r.id; }).concat([r]); save(); toast('✔ ' + t('recette_ajoutee')); location.hash = '#recette/' + r.id;
    };
  };
  function mailRecette(x) {
    var txt = x.nom + '\n' + t('pays_origine') + ' : ' + x.pays + '\n' + t('temps') + ' : ' + x.temps + ' · ' + x.portions + ' ' + t('portions') + '\n' + t('convient_pour') + ' : ' + (x.tags.join(', ') || '-') + '\n\n' + t('ingredients') + ' :\n- ' + x.ingredients.join('\n- ') + '\n\n' + t('preparation') + ' :\n' + x.etapes.map(function (e, i) { return (i + 1) + '. ' + e; }).join('\n') + '\n';
    return 'mailto:' + SITE.contact + '?subject=' + encodeURIComponent(t('mail_recette').replace('{nom}', x.nom).replace('{pays}', x.pays)) + '&body=' + encodeURIComponent(txt);
  }
  VIEWS.recette = function (id) {
    var x = allRecipes().find(function (y) { return y.id === id; });
    if (!x) return VIEWS.recettes();
    var body = '<div class="card tape" style="--tape:var(--manger)"><h1>' + x.em + ' ' + esc(x.nom) + '</h1><div class="tags"><span class="tag">🌍 ' + esc(x.origine) + '</span><span class="tag">⏱ ' + esc(x.temps) + '</span>' + (x.decouverte ? '<span class="tag on">✨ ' + t('decouverte') + '</span>' : '') + '<span class="tag">🍽️ ' + x.portions + ' ' + t('portions') + '</span></div><div class="tags">' + x.tags.map(function (g) { var rb = D.manger.rubriques.find(function (r) { return r.id === g; }); return rb ? '<span class="tag on">' + rb.em + ' ' + esc(rb.court || rb.nom) + '</span>' : ''; }).join('') + '</div></div>' +
      '<div class="card alt"><h2 style="margin-top:0">🛒 ' + t('ingredients') + '</h2>' + x.ingredients.map(function (i, k) { return '<label class="todo"><input type="checkbox"><div>' + md(i) + '</div></label>'; }).join('') + '</div>' +
      '<h2>👩‍🍳 ' + t('preparation') + '</h2>' + blocks([{ steps: x.etapes }]) +
      (x.astuce ? blocks([{ note: x.astuce, titre: '💡 ' + t('astuce') }]) : '') +
      (x.pimper ? '<h3>✨ ' + t('pimper') + '</h3>' + blocks([{ ul: x.pimper }]) : '') +
      (x.remplacer ? '<h3>🔁 ' + t('remplacer') + '</h3>' + blocks([{ ul: x.remplacer }]) : '') +
      (x.variantes ? '<h3>🔄 ' + t('variantes') + '</h3>' + blocks([{ ul: x.variantes }]) : '') +
      (x.alternative ? '<p><b>' + t('si_tu_naccroches_pas') + '</b> ' + md(x.alternative) + '</p>' : '') +
      (x.perso ? '<div class="card note"><h3 style="margin-top:0">💌 ' + t('partager_recette') + '</h3><p>' + t('partager_recette_d') + '</p><a class="btn main" href="' + mailRecette(x) + '">✉️ ' + t('envoyer_recette') + '</a></div><div class="row"><a class="btn" href="#ajouter-recette/' + x.id + '">✏️ ' + t('modifier') + '</a><button class="btn ghost" id="rdel">🗑 ' + t('supprimer') + '</button></div>' : '');
    page(x.nom, t('les_recettes'), body);
    if ($('rdel')) $('rdel').onclick = function () { ask(t('confirmer_suppr'), function () { S.mesRecettes = S.mesRecettes.filter(function (y) { return y.id !== x.id; }); save(); location.hash = '#recettes'; }); };
  };

  /* ---------- Bouger ---------- */
  VIEWS.bouger = function () {
    var B = D.bouger;
    var body = '<div style="--c:var(--bouger)" class="doodle">' + icon('bouger', 90) + '</div>' + blocks(B.intro) + blocks([{ warn: B.securite, titre: t('securite_dabord') }]) +
      '<h2>' + t('choisis_niveau') + '</h2>' + B.niveaux.map(function (n) { return '<a class="item" href="#niveau/' + n.id + '"><span class="em">' + n.em + '</span><div><b>' + esc(n.nom) + (S.niveau === n.id ? ' <span class="pill">' + t('mon_niveau') + '</span>' : '') + '</b><span class="d">' + esc(n.pour) + '</span></div><span class="go">→</span></a>'; }).join('') +
      '<h2>✏️ ' + t('exos_dessins') + '</h2><p class="small muted">' + t('exos_dessins_d') + '</p>' + exoGrid() + rappel(3) +
      B.sections.map(function (s) { return '<details><summary>' + s.em + ' ' + esc(s.titre) + '</summary>' + blocks(s.texte) + '</details>'; }).join('') + linksHtml(B.liens);
    page(t('porte_bouger'), t('porte_bouger_s'), body);
  };
  VIEWS.niveau = function (id) {
    var n = D.bouger.niveaux.find(function (x) { return x.id === id; });
    if (!n) return VIEWS.bouger();
    var body = '<div class="card tape" style="--tape:var(--bouger)"><h1>' + n.em + ' ' + esc(n.nom) + '</h1><p class="hand">' + md(n.pour) + '</p>' + (S.niveau === n.id ? '<span class="pill">✔ ' + t('mon_niveau') + '</span>' : '<button class="btn small" id="setN">' + t('choisir_ce_niveau') + '</button>') + '</div>' +
      blocks(n.texte) + '<h2>' + t('ma_semaine_type') + '</h2>' + blocks([{ table: n.semaine }]) +
      n.seances.map(function (s, i) { return '<div class="card' + (i % 2 ? ' alt' : '') + '"><h3>' + esc(s.nom) + ' <span class="pill">' + esc(s.duree) + '</span></h3>' + blocks(s.texte) + (s.phases ? '<button class="btn main" data-s="' + i + '">▶ ' + t('lancer_minuteur') + '</button>' : '') + '</div>'; }).join('') +
      '<div id="tmr"></div>' + (n.liens ? linksHtml(n.liens) : '');
    page(n.nom, t('porte_bouger'), body);
    if ($('setN')) $('setN').onclick = function () { S.niveau = n.id; save(); toast('✔ ' + t('niveau_choisi')); route(); };
    document.querySelectorAll('[data-s]').forEach(function (b) { b.onclick = function () { intervalTimer($('tmr'), n.seances[Number(b.dataset.s)]); $('tmr').scrollIntoView({ behavior: 'smooth' }); }; });
  };
  /* Minuteur d'intervalles (sport) : grand chiffre = l'étape en cours, petit = le total restant.
     Pause, reprise, étape suivante et remise à zéro. Une phase = [type, secondes, texte, id d'exercice dessiné]. */
  function intervalTimer(box, s) {
    var C = { fast: 'var(--manger)', slow: 'var(--respirer)', warm: 'var(--bouger)', cool: 'var(--sommeil)', rest: 'var(--respirer)' };
    var ph = s.phases, total = ph.reduce(function (a, p) { return a + p[1]; }, 0);
    box.innerHTML = '<div class="timer" id="tm"><div class="sub">' + esc(s.nom) + '</div><div class="ph" id="tph">' + t('etape') + ' 1 / ' + ph.length + ' : ' + esc(ph[0][2]) + '</div><div id="tfig"></div><div class="clock" id="tcl">' + mmss(ph[0][1]) + '</div><div class="sub" id="ttot">' + t('temps_total') + ' : ' + mmss(total) + '</div><div id="tnx" class="small">' + (ph[1] ? t('ensuite') + ' : ' + esc(ph[1][2]) : '') + '</div><div class="plan">' + ph.map(function (p) { return '<i style="flex:' + p[1] + ';background:' + (C[p[0]] || 'var(--ink)') + '"></i>'; }).join('') + '</div>' +
      '<div class="row c"><button class="btn main" id="tgo">▶ ' + t('demarrer') + '</button><button class="btn" id="tpz" hidden>⏸ ' + t('pause') + '</button><button class="btn" id="tsk" hidden>⏭ ' + t('etape_suivante') + '</button><button class="btn ghost" id="trz">↺ ' + t('remise_zero') + '</button></div><p class="small muted">' + t('minuteur_aide') + '</p></div>';
    var i = 0, left = ph[0][1], last = 0, iv = null, lock = null, running = false, started = false;
    function show() {
      var p = ph[i];
      $('tph').textContent = t('etape') + ' ' + (i + 1) + ' / ' + ph.length + ' : ' + p[2];
      $('tnx').textContent = ph[i + 1] ? t('ensuite') + ' : ' + ph[i + 1][2] : '';
      $('tfig').innerHTML = p[3] ? DS.anim(p[3]) : '';
      $('tm').style.setProperty('--phase-bg', 'color-mix(in srgb,' + (C[p[0]] || 'var(--paper)') + ' 25%, var(--paper))');
      document.querySelectorAll('#tm .plan i').forEach(function (e, j) { e.classList.toggle('on', j <= i && started); });
      tick();
    }
    function tick() { var rest = left + ph.slice(i + 1).reduce(function (a, p) { return a + p[1]; }, 0); $('tcl').textContent = mmss(left); $('ttot').textContent = started ? t('temps_total_restant') + ' : ' + mmss(rest) : t('temps_total') + ' : ' + mmss(total); }
    function enter(k) { i = k; left = ph[k][1]; show(); tone(ph[k][0] === 'fast' ? 880 : 587, .25, .2); }
    function loop() { var now = performance.now(); left -= (now - last) / 1000; last = now; if (!$('tcl')) return clearInterval(iv); if (left <= 0) { if (i + 1 < ph.length) enter(i + 1); else return finish(); } tick(); }
    function play() { audio(); try { navigator.wakeLock && navigator.wakeLock.request('screen').then(function (l) { lock = l; }); } catch (e) { } running = true; last = performance.now(); clearInterval(iv); iv = setInterval(loop, 200); $('tgo').hidden = true; $('tpz').hidden = false; $('tsk').hidden = false; }
    function pause() { running = false; clearInterval(iv); try { lock && lock.release(); } catch (e) { } $('tgo').hidden = false; $('tgo').textContent = '▶ ' + t('reprendre'); $('tpz').hidden = true; }
    function finish() { clearInterval(iv); running = false; try { lock && lock.release(); } catch (e) { } left = 0; tick(); $('tph').textContent = '🎉 ' + t('seance_terminee'); $('tfig').innerHTML = ''; $('tgo').hidden = true; $('tpz').hidden = true; $('tsk').hidden = true; tone(784, .3, .2); var d = day(); d.done.sport = true; d.sport = (d.sport || 0) + Math.round(total / 60); save(); }
    onLeave(function () { clearInterval(iv); });
    $('tgo').onclick = function () { if (!started) { started = true; enter(0); } play(); };
    $('tpz').onclick = pause;
    $('tsk').onclick = function () { if (i + 1 < ph.length) enter(i + 1); else finish(); };
    $('trz').onclick = function () { clearInterval(iv); running = false; started = false; i = 0; left = ph[0][1]; show(); $('tgo').hidden = false; $('tgo').textContent = '▶ ' + t('demarrer'); $('tpz').hidden = true; $('tsk').hidden = true; };
    show();
  }

  /* Minuteur simple réglable (1 min à 2 h) avec pause et remise à zéro. Retourne l'élément ; onEnd(minutes) à la fin. */
  function simpleTimer(box, opts) {
    var min = opts.min || 15, left = min * 60, last = 0, iv = null, run = false;
    box.innerHTML = '<div class="stage"><div class="seg" id="stp">' + (opts.presets || [5, 10, 15, 25, 45, 60]).map(function (n) { return '<button data-v="' + n + '" aria-pressed="' + (n === min) + '">' + (n >= 60 ? (n / 60) + ' h' : n + ' min') + '</button>'; }).join('') + '</div>' +
      '<label class="f" style="max-width:260px">' + t('duree_libre') + '<input class="inp" type="number" id="stm" min="1" max="120" value="' + min + '" inputmode="numeric"></label>' +
      '<div class="bigtime" id="stt">' + mmss(left) + '</div><div class="row c"><button class="btn main" id="sgo">▶ ' + t('demarrer') + '</button><button class="btn" id="spz" hidden>⏸ ' + t('pause') + '</button><button class="btn ghost" id="srz">↺ ' + t('remise_zero') + '</button></div><p class="small muted" id="sms"></p></div>';
    function setMin(n) { n = Math.max(1, Math.min(120, Math.round(Number(n) || 1))); min = n; left = n * 60; $('stm').value = n; $('stt').textContent = mmss(left); $('stp').querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', String(Number(y.dataset.v) === n)); }); }
    $('stp').querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (run) return; setMin(b.dataset.v); }; });
    $('stm').onchange = function () { if (run) return; setMin($('stm').value); if (Number($('stm').value) >= 120) $('sms').textContent = t('max_2h'); };
    function loop() { var now = performance.now(); left -= (now - last) / 1000; last = now; if (!$('stt')) return clearInterval(iv); $('stt').textContent = mmss(left); if (left <= 0) { clearInterval(iv); run = false; tone(784, .6, .15); setTimeout(function () { tone(988, .6, .15); }, 350); $('sgo').hidden = false; $('sgo').textContent = '▶ ' + t('demarrer'); $('spz').hidden = true; left = min * 60; if (opts.onEnd) opts.onEnd(min); } }
    $('sgo').onclick = function () { audio(); if (!run && left <= 0) left = min * 60; run = true; last = performance.now(); clearInterval(iv); iv = setInterval(loop, 250); $('sgo').hidden = true; $('spz').hidden = false; if (opts.onStart) opts.onStart(); };
    $('spz').onclick = function () { run = false; clearInterval(iv); $('sgo').hidden = false; $('sgo').textContent = '▶ ' + t('reprendre'); $('spz').hidden = true; };
    $('srz').onclick = function () { run = false; clearInterval(iv); $('sgo').hidden = false; $('sgo').textContent = '▶ ' + t('demarrer'); $('spz').hidden = true; setMin(min); };
    onLeave(function () { clearInterval(iv); });
  }

  /* ---------- Outils interactifs ---------- */
  var TOOLS = {};
  VIEWS.outil = function (id) {
    var x = TOOLS[id]; if (!x) return VIEWS.cerveau();
    var info = (D.ui.outils || {})[id] || {};
    page(toolName(id), t('exercice'), '<p class="hand">' + md(info.intro || '') + '</p>' + (info.erreurs ? blocks([{ warn: info.erreurs, titre: t('erreurs_a_eviter') }]) : '') + (info.avant ? blocks(info.avant) : '') + (info.etapes ? blocks([{ steps: info.etapes }]) : '') + '<div class="card" id="tool"></div>' + (info.apres ? blocks(info.apres) : '') + (info.technique ? '<p><a href="#technique/' + info.technique + '">📖 ' + t('en_savoir_plus') + '</a></p>' : '') + rappel());
    x.run($('tool'));
  };

  /* Table de Schulte */
  TOOLS.schulte = { nom: 'Table de Schulte', em: '🔢', porte: 'cerveau', run: function (box) {
    var st = { size: 5, dir: 'up', target: 1, start: 0, iv: null, run: false, abc: false };
    var lab = function (v) { return st.abc && st.size === 5 ? String.fromCharCode(64 + v) : String(v); };
    box.innerHTML = '<div class="stage"><div class="row c"><div class="seg" id="sz"><button data-v="5" aria-pressed="true">5 × 5</button><button data-v="6" aria-pressed="false">6 × 6</button></div><div class="seg" id="dr"><button data-v="up" aria-pressed="true">1 → fin</button><button data-v="down" aria-pressed="false">fin → 1</button></div><div class="seg" id="ab"><button data-v="0" aria-pressed="true">1 2 3</button><button data-v="1" aria-pressed="false">A → Y</button></div></div>' +
      '<div class="row c" style="gap:24px"><span class="label">' + t('cherche') + ' : <b id="tg" style="font-size:1.6rem">–</b></span><span class="bigtime" id="tt">0,0 s</span></div><div class="sgrid" id="g"></div><button class="btn main" id="go">▶ ' + t('commencer') + '</button><p id="res" class="label"></p></div>';
    function seg(id, k) { $(id).querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (st.run) return; st[k] = k === 'size' ? Number(b.dataset.v) : b.dataset.v; $(id).querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', String(y === b)); }); build(false); }; }); }
    seg('sz', 'size'); seg('dr', 'dir');
    $('sz').querySelectorAll('button').forEach(function (b) { var f = b.onclick; b.onclick = function () { if (st.run) return; if (b.dataset.v === '6' && st.abc) { st.abc = false; $('ab').querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', String(y.dataset.v === '0')); }); toast(t('schulte_6_chiffres')); } f(); }; });
    $('ab').querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (st.run) return; st.abc = b.dataset.v === '1'; if (st.abc) { st.size = 5; $('sz').querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', String(y.dataset.v === '5')); }); } $('ab').querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', String(y === b)); }); build(false); }; });
    function build(active) {
      var n = st.size * st.size, nums = shuffle(Array.from({ length: n }, function (_, i) { return i + 1; }));
      st.target = st.dir === 'up' ? 1 : n; var g = $('g'); g.style.gridTemplateColumns = 'repeat(' + st.size + ',1fr)';
      var c = st.size % 2 ? Math.floor(n / 2) : -1;
      g.innerHTML = nums.map(function (v, i) { return '<button data-v="' + v + '"' + (i === c ? ' class="center"' : '') + (active ? '' : ' disabled') + '>' + lab(v) + '</button>'; }).join('');
      g.querySelectorAll('button').forEach(function (b) { b.onclick = function () { tap(b, Number(b.dataset.v)); }; });
      $('tg').textContent = active ? lab(st.target) : '–';
    }
    function tap(b, v) {
      if (!st.run) return;
      if (v !== st.target) { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); return; }
      b.classList.add('found'); b.disabled = true;
      var n = st.size * st.size;
      if (v === (st.dir === 'up' ? n : 1)) { st.run = false; clearInterval(st.iv); var s = Math.round((performance.now() - st.start) / 100) / 10; $('tt').textContent = fmt(s) + ' s'; $('tg').textContent = '🎉'; $('go').textContent = t('nouvelle_grille');
        var d = day(); d.schulte = d.schulte ? Math.min(d.schulte, s) : s; d.schulteDetail = st.size + '×' + st.size + ' ' + (st.dir === 'up' ? '↑' : '↓'); d.done.schulte = true; save();
        $('res').textContent = '✔ ' + fmt(s) + ' s ' + t('enregistre_suivi'); return; }
      st.target += st.dir === 'up' ? 1 : -1; $('tg').textContent = lab(st.target);
    }
    build(false);
    onLeave(function () { clearInterval(st.iv); });
    $('go').onclick = function () { build(true); st.run = true; st.start = performance.now(); $('res').textContent = ''; $('go').textContent = t('recommencer'); clearInterval(st.iv); st.iv = setInterval(function () { if ($('tt')) $('tt').textContent = fmt((performance.now() - st.start) / 1000) + ' s'; }, 100); };
  } };

  /* Stroop */
  TOOLS.stroop = { nom: 'Stroop', em: '🎨', porte: 'cerveau', run: function (box) {
    var SC = D.ui.couleurs, st = { items: [], i: 0, err: 0, start: 0, iv: null, mode: '' };
    box.innerHTML = '<div class="stage"><div class="row c"><button class="btn" id="w">' + t('stroop_echauffement') + '</button><button class="btn" id="c">' + t('stroop_conflit') + '</button><button class="btn" id="r">' + t('stroop_inverse') + '</button></div>' +
      '<div class="row c" style="gap:24px"><span class="label" id="n">0 / 20</span><span class="bigtime" id="tt">0,0 s</span></div><div class="wordbox" id="wd">' + t('pret') + ' ?</div><div class="cbtns" id="cb">' + SC.map(function (c, k) { return '<button disabled data-k="' + k + '" style="background:' + c[2] + '">' + esc(c[1]) + '</button>'; }).join('') + '</div><p id="res" class="label"></p></div>';
    function start(mode) {
      clearInterval(st.iv); st.mode = mode; st.items = []; st.i = 0; st.err = 0; st.start = 0; var prev = -1;
      for (var n = 0; n < 20; n++) { var ink; do { ink = Math.floor(Math.random() * SC.length); } while (ink === prev); prev = ink; var w = -1; if (mode !== 'w') { do { w = Math.floor(Math.random() * SC.length); } while (w === ink); } st.items.push([w, ink]); }
      $('res').textContent = mode === 'r' ? t('stroop_inverse_aide') : ''; show(); $('cb').querySelectorAll('button').forEach(function (b) { b.disabled = false; });
    }
    function show() { var it = st.items[st.i]; $('wd').textContent = it[0] < 0 ? 'XXXX' : SC[it[0]][0]; $('wd').style.color = SC[it[1]][2]; $('n').textContent = (st.i + 1) + ' / 20'; }
    $('cb').querySelectorAll('button').forEach(function (b) { b.onclick = function () {
      if (!st.mode) return; if (!st.start) { st.start = performance.now(); st.iv = setInterval(function () { if ($('tt')) $('tt').textContent = fmt((performance.now() - st.start) / 1000) + ' s'; }, 100); }
      var it = st.items[st.i], good = st.mode === 'r' ? it[0] : it[1];
      if (Number(b.dataset.k) !== good) { st.err++; $('wd').style.outline = '4px solid var(--warn)'; setTimeout(function () { if ($('wd')) $('wd').style.outline = ''; }, 250); }
      st.i++; if (st.i < 20) return show();
      clearInterval(st.iv); var s = Math.round((performance.now() - st.start) / 100) / 10; $('tt').textContent = fmt(s) + ' s'; $('wd').textContent = '🎉'; $('wd').style.color = '';
      $('cb').querySelectorAll('button').forEach(function (y) { y.disabled = true; });
      var d = day(); if (st.mode === 'w') d.stroopX = s; else if (st.mode === 'c') { d.stroopC = s; d.stroopErr = st.err; } else d.stroopR = s; d.done.stroop = true; save();
      var msg = s + ' s, ' + st.err + ' ' + t('erreurs') + '.'; if (st.mode === 'c' && d.stroopX) msg += ' ' + t('cout_stroop') + ' : ' + fmt(s - d.stroopX) + ' s.';
      $('res').textContent = '✔ ' + msg.replace('.', ',') + ' ' + t('enregistre_suivi'); st.mode = '';
    }; });
    $('w').onclick = function () { start('w'); }; $('c').onclick = function () { start('c'); }; $('r').onclick = function () { start('r'); };
    onLeave(function () { clearInterval(st.iv); });
  } };

  /* N-back */
  TOOLS.nback = { nom: 'N-back', em: '🔁', porte: 'cerveau', run: function (box) {
    var L = 'BCDFGHKLMPRST'.split(''), st = { n: 1, seq: [], tg: [], i: -1, hits: 0, fa: 0, pr: false, iv: null, run: false };
    box.innerHTML = '<div class="stage"><div class="seg" id="lv"><button data-v="1" aria-pressed="true">' + t('niveau') + ' 1</button><button data-v="2" aria-pressed="false">' + t('niveau') + ' 2</button><button data-v="3" aria-pressed="false">' + t('niveau') + ' 3</button></div><span class="label" id="n">–</span><div class="wordbox" id="wd">' + t('pret') + ' ?</div><div class="row c"><button class="btn main" id="go">▶ ' + t('commencer') + '</button><button class="btn big" id="hit" disabled style="width:auto">' + t('pareil') + ' !</button></div><p id="res" class="label"></p></div>';
    $('lv').querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (st.run) return; st.n = Number(b.dataset.v); $('lv').querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', String(y === b)); }); }; });
    function build() { var n = st.n, len = 20 + n, pos = []; while (pos.length < 6) { var k = n + Math.floor(Math.random() * 20); if (pos.indexOf(k) < 0) pos.push(k); } st.seq = []; st.tg = []; for (var i = 0; i < len; i++) { if (pos.indexOf(i) >= 0) { st.seq.push(st.seq[i - n]); st.tg.push(true); continue; } var c; do { c = L[Math.floor(Math.random() * L.length)]; } while (i >= n && c === st.seq[i - n]); st.seq.push(c); st.tg.push(false); } }
    function step() { st.i++; st.pr = false; if (st.i >= st.seq.length) return end(); var w = $('wd'); if (!w) return; w.style.outline = ''; w.textContent = st.seq[st.i]; $('n').textContent = (st.i + 1) + ' / ' + st.seq.length; setTimeout(function () { if (st.run && $('wd')) $('wd').textContent = ''; }, 2000); }
    function hit() { if (!st.run || st.i < 0 || st.pr) return; st.pr = true; if (st.tg[st.i]) { st.hits++; $('wd').style.outline = '4px solid var(--ok)'; } else { st.fa++; $('wd').style.outline = '4px solid var(--warn)'; } }
    function end() { clearInterval(st.iv); st.run = false; $('hit').disabled = true; $('wd').textContent = '🎉'; var tot = st.tg.filter(Boolean).length; $('res').textContent = t('niveau') + ' ' + st.n + ' : ' + st.hits + ' / ' + tot + ' ' + t('trouves') + ', ' + st.fa + ' ' + t('fausses_alertes') + '. ' + t('enregistre_suivi'); var d = day(); d.nback = Math.max(d.nback || 0, st.n + (st.hits === tot && !st.fa ? .5 : 0)); d.done.nback = true; save(); }
    $('go').onclick = function () { clearInterval(st.iv); build(); st.i = -1; st.hits = 0; st.fa = 0; st.run = true; $('hit').disabled = false; $('res').textContent = ''; step(); st.iv = setInterval(step, 2500); };
    $('hit').onclick = hit;
    var kd = function (e) { if (st.run && (e.code === 'Space')) { e.preventDefault(); hit(); } }; document.addEventListener('keydown', kd);
    onLeave(function () { clearInterval(st.iv); st.run = false; document.removeEventListener('keydown', kd); });
  } };

  /* Mots à retenir */
  TOOLS.mots = { nom: 'Mémoire des mots', em: '📝', porte: 'cerveau', run: function (box) {
    var BANK = D.ui.mots, st = { n: 10, list: [], iv: null };
    box.innerHTML = '<div class="stage"><div class="seg" id="nb"><button data-v="10" aria-pressed="true">10</button><button data-v="15" aria-pressed="false">15</button><button data-v="20" aria-pressed="false">20</button></div><button class="btn main" id="nw">🎲 ' + t('nouvelle_liste') + '</button><div class="counter" id="cd"></div><ol class="memlist" id="ml" style="width:100%"></ol><button class="btn" id="hd" disabled>🙈 ' + t('cacher_tester') + '</button>' +
      '<div id="ts" hidden style="width:100%"><label class="f">' + t('tes_mots_ordre') + '<textarea class="inp" id="an" rows="6"></textarea></label><p></p><button class="btn main" id="ck">✔ ' + t('verifier') + '</button></div><p id="res" class="label"></p></div>';
    $('nb').querySelectorAll('button').forEach(function (b) { b.onclick = function () { st.n = Number(b.dataset.v); $('nb').querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', String(y === b)); }); }; });
    $('nw').onclick = function () { st.list = shuffle(BANK.slice()).slice(0, st.n); $('ml').innerHTML = st.list.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join(''); $('hd').disabled = false; $('ts').hidden = true; $('res').textContent = ''; var left = st.n * 30; clearInterval(st.iv); var sh = function () { if ($('cd')) $('cd').textContent = '⏳ ' + mmss(left); }; sh(); st.iv = setInterval(function () { left--; sh(); if (left <= 0) { clearInterval(st.iv); $('cd').textContent = t('temps_ecoule'); } }, 1000); };
    $('hd').onclick = function () { clearInterval(st.iv); $('cd').textContent = ''; $('ml').innerHTML = ''; $('ts').hidden = false; $('an').value = ''; $('an').focus(); };
    var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z-]/g, '').replace(/s$/, ''); };
    $('ck').onclick = function () {
      var a = $('an').value.split(/[\n,;]+/).map(norm).filter(Boolean);
      var marks = st.list.map(function (w, i) { return a[i] === norm(w); }), place = marks.filter(Boolean).length;
      var found = st.list.filter(function (w) { return a.indexOf(norm(w)) >= 0; }).length;
      $('ml').innerHTML = st.list.map(function (w, i) { return '<li class="' + (marks[i] ? 'ok' : 'ko') + '">' + esc(w) + '</li>'; }).join('');
      $('res').textContent = found + ' / ' + st.list.length + ' ' + t('mots_retrouves') + ', ' + place + ' ' + t('bonne_place') + '. ' + t('enregistre_suivi');
      var d = day(); d.mots = Math.max(d.mots || 0, found); d.done.mots = true; save();
    };
    onLeave(function () { clearInterval(st.iv); });
  } };

  /* Chiffres en paquets */
  TOOLS.chiffres = { nom: 'Chiffres en paquets', em: '🔟', porte: 'cerveau', run: function (box) {
    var st = { len: 6, cur: '', iv: null, rev: false };
    box.innerHTML = '<div class="stage"><div class="seg" id="ln">' + [5, 6, 7, 8, 9, 10, 12].map(function (n) { return '<button data-v="' + n + '" aria-pressed="' + (n === 6) + '">' + n + '</button>'; }).join('') + '</div><label class="row small"><input type="checkbox" id="rv" style="width:20px;height:20px"> ' + t('a_lenvers') + '</label><button class="btn main" id="nw">🎲 ' + t('nouvelle_serie') + '</button><div class="digits" id="dg"></div><div class="counter" id="cd"></div><div class="row c" id="in" hidden><input class="inp" id="an" inputmode="numeric" autocomplete="off" style="max-width:220px"><button class="btn" id="ck">✔</button></div><p id="res" class="label"></p></div>';
    $('ln').querySelectorAll('button').forEach(function (b) { b.onclick = function () { st.len = Number(b.dataset.v); $('ln').querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', String(y === b)); }); }; });
    $('nw').onclick = function () {
      clearInterval(st.iv); st.rev = $('rv').checked; st.cur = Array.from({ length: st.len }, function () { return Math.floor(Math.random() * 10); }).join('');
      $('dg').textContent = st.cur.match(/.{1,2}/g).join(' '); $('in').hidden = true; $('res').textContent = ''; $('nw').disabled = true;
      var left = st.len * 2, ph = 'look'; $('cd').textContent = t('regarde') + ' : ' + left + ' s';
      st.iv = setInterval(function () { if (!$('cd')) return clearInterval(st.iv); left--; if (ph === 'look') { if (left > 0) $('cd').textContent = t('regarde') + ' : ' + left + ' s'; else { ph = 'wait'; left = 5; $('dg').textContent = '• • •'; $('cd').textContent = t('attends') + ' : 5 s'; } } else { if (left > 0) $('cd').textContent = t('attends') + ' : ' + left + ' s'; else { clearInterval(st.iv); $('dg').textContent = ''; $('cd').textContent = st.rev ? t('tape_envers') : t('tape_serie'); $('in').hidden = false; $('nw').disabled = false; $('an').value = ''; $('an').focus(); } } }, 1000);
    };
    function check() { var a = $('an').value.replace(/\D/g, ''); if (!a) return; var goal = st.rev ? st.cur.split('').reverse().join('') : st.cur; var ok = a === goal; $('res').innerHTML = ok ? '✔ ' + t('juste') + ' !' : t('la_serie_etait') + ' <b>' + goal + '</b>'; $('in').hidden = true; $('cd').textContent = ''; if (ok) { var d = day(); d.chiffres = Math.max(d.chiffres || 0, st.len); d.done.chiffres = true; save(); } }
    $('ck').onclick = check; $('an').onkeydown = function (e) { if (e.key === 'Enter') check(); };
    onLeave(function () { clearInterval(st.iv); });
  } };

  /* Point fixe : minuteur + compteur de distractions */
  TOOLS.pointfixe = { nom: 'Point fixe', em: '⚫', porte: 'cerveau', run: function (box) {
    var st = { min: 4, n: 0, end: 0, iv: null };
    box.innerHTML = '<div class="stage"><div class="seg" id="mn">' + [2, 4, 6, 8].map(function (n) { return '<button data-v="' + n + '" aria-pressed="' + (n === 4) + '">' + n + ' min</button>'; }).join('') + '</div><svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="14" fill="currentColor"/></svg><div class="bigtime" id="tt">04:00</div><button class="btn big" id="tap" disabled style="max-width:360px">✋ ' + t('je_me_suis_evade') + ' (<span id="n">0</span>)</button><div class="row c"><button class="btn main" id="go">▶ ' + t('commencer') + '</button><button class="btn ghost small" id="blk">⬛ ' + t('ecran_noir') + '</button></div><p id="res" class="label"></p></div>';
    $('mn').querySelectorAll('button').forEach(function (b) { b.onclick = function () { st.min = Number(b.dataset.v); $('tt').textContent = mmss(st.min * 60); $('mn').querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', String(y === b)); }); }; });
    $('blk').onclick = blackout;
    $('tap').onclick = function () { st.n++; $('n').textContent = st.n; };
    $('go').onclick = function () { audio(); st.n = 0; $('n').textContent = 0; $('tap').disabled = false; st.end = performance.now() + st.min * 60000; clearInterval(st.iv); st.iv = setInterval(function () { if (!$('tt')) return clearInterval(st.iv); var l = (st.end - performance.now()) / 1000; $('tt').textContent = mmss(l); if (l <= 0) { clearInterval(st.iv); tone(660, .5, .15); $('tap').disabled = true; $('res').textContent = '✔ ' + st.n + ' ' + t('evasions') + '. ' + t('enregistre_suivi'); var d = day(); d.distractions = st.n; d.done.pointfixe = true; save(); } }, 250); };
    onLeave(function () { clearInterval(st.iv); });
  } };

  /* Bloc Flow : minuteur + liste parking */
  TOOLS.bloc = { nom: 'Bloc Flow (minuteur)', em: '⏳', porte: 'cerveau', run: function (box) {
    box.innerHTML = '<label class="f" style="width:100%">' + t('mon_but') + '<input class="inp" id="but" placeholder="' + t('mon_but_ph') + '"></label><div id="tmb"></div>' +
      '<label class="f" style="width:100%">🅿️ ' + t('liste_parking') + '<textarea class="inp" id="pk" placeholder="' + t('liste_parking_ph') + '"></textarea></label><p id="res" class="label"></p>';
    var d0 = day(); $('pk').value = d0.parking || ''; $('but').value = d0.but || '';
    $('pk').oninput = function () { day().parking = $('pk').value; save(); }; $('but').oninput = function () { day().but = $('but').value; save(); };
    simpleTimer($('tmb'), { min: 25, presets: [10, 15, 25, 45, 60, 90], onStart: function () { tone(523, .4, .12); }, onEnd: function (m) { $('res').textContent = '🎉 ' + t('bloc_fini'); var d = day(); d.blocs = (d.blocs || 0) + m; d.done.bloc = true; save(); } });
  } };

  /* Minuteur libre (pause nature, sieste, lecture…) */
  TOOLS.minuteur = { nom: 'Minuteur', em: '⏱️', porte: 'cerveau', run: function (box) {
    var q = Number((location.hash.split('/')[2]) || 15);
    simpleTimer(box, { min: q, presets: [5, 10, 15, 20, 30, 60], onEnd: function () { toast('⏰ ' + t('temps_ecoule')); } });
  } };

  /* Bruits blanc, rose et brun fabriqués par l'appli (marche hors ligne) */
  TOOLS.bruit = { nom: 'Bruits blanc, rose et brun', em: '🎧', porte: 'cerveau', run: function (box) {
    var node = null, gain = null, kind = '';
    box.innerHTML = dsLang(DS.fixe('bruits')) + '<div class="stage"><div class="seg" id="nk"><button data-v="blanc">⚪ ' + t('bruit_blanc') + '</button><button data-v="rose">🌸 ' + t('bruit_rose') + '</button><button data-v="brun">🟤 ' + t('bruit_brun') + '</button></div>' +
      '<label class="f" style="max-width:280px">🔉 ' + t('volume') + '<input type="range" id="vol" min="0" max="100" value="35"></label><button class="btn" id="nstop">■ ' + t('arreter') + '</button><p class="small muted">' + t('bruit_aide') + '</p></div>';
    function make(k) {
      var len = 2 * AC.sampleRate, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0), b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
      for (var i = 0; i < len; i++) {
        var w = Math.random() * 2 - 1;
        if (k === 'blanc') d[i] = w * .5;
        else if (k === 'rose') { b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11; b6 = w * .115926; }
        else { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; }
      }
      return buf;
    }
    function stop() { try { node && node.stop(); } catch (e) { } node = null; kind = ''; $('nk') && $('nk').querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', 'false'); }); }
    function play(k) {
      audio(); if (!AC) return toast(t('pas_de_son'));
      stop(); kind = k; gain = gain || AC.createGain(); gain.gain.value = Number($('vol').value) / 100 * .6; gain.connect(AC.destination);
      node = AC.createBufferSource(); node.buffer = make(k); node.loop = true; node.connect(gain); node.start();
      $('nk').querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', String(y.dataset.v === k)); });
    }
    $('nk').querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (kind === b.dataset.v) stop(); else play(b.dataset.v); }; });
    $('vol').oninput = function () { if (gain) gain.gain.value = Number($('vol').value) / 100 * .6; };
    $('nstop').onclick = stop;
    onLeave(stop);
  } };

  /* Rituel de démarrage guidé : l'appli dit quoi faire, étape par étape */
  TOOLS.rituel = { nom: 'Rituel de démarrage guidé', em: '🔑', porte: 'cerveau', run: function (box) {
    var R = D.programme.rituel_guide, i = 0, iv = null;
    function draw() {
      clearInterval(iv);
      var st = R[i], last = i === R.length - 1;
      box.innerHTML = '<p class="label center">' + t('etape') + ' ' + (i + 1) + ' / ' + R.length + '</p><div class="progress"><span style="width:' + (100 * (i + 1) / R.length) + '%"></span></div>' +
        '<h2>' + (st.em || '') + ' ' + md(st.titre) + '</h2>' + (st.exos ? st.exos.map(function (e) { return '<h3>' + md(e[1]) + '</h3><div class="animbox">' + DS.anim(e[0]) + '</div>'; }).join('') : '') + blocks(st.texte) +
        (st.but ? '<label class="f">' + t('mon_but') + '<input class="inp" id="rbut" placeholder="' + t('mon_but_ph') + '" value="' + esc(day().but || '') + '"></label>' : '') +
        (st.chrono ? '<div class="bigtime center" id="rch">' + mmss(st.chrono) + '</div><p class="center"><button class="btn" id="rgo">▶ ' + t('lancer_chrono') + ' (' + mmss(st.chrono) + ')</button></p>' : '') +
        '<div class="row c">' + (i ? '<button class="btn" id="rprev">← ' + t('retour') + '</button>' : '') + '<button class="btn main" id="rnext">' + (last ? '✔ ' + t('cest_parti') : t('cest_fait') + ' →') + '</button></div>';
      if ($('rbut')) $('rbut').oninput = function () { day().but = $('rbut').value; save(); };
      if ($('rgo')) $('rgo').onclick = function () { audio(); var l = st.chrono, end = performance.now() + l * 1000; tone(587, .25, .15); iv = setInterval(function () { if (!$('rch')) return clearInterval(iv); var r = (end - performance.now()) / 1000; $('rch').textContent = mmss(r); if (r <= 0) { clearInterval(iv); tone(784, .4, .15); } }, 250); };
      if ($('rprev')) $('rprev').onclick = function () { i--; draw(); };
      $('rnext').onclick = function () { if (last) { var d = day(); d.done.rituel = true; save(); location.hash = st.ensuite || '#outil/bloc'; return; } i++; draw(); box.scrollIntoView({ behavior: 'smooth' }); };
    }
    onLeave(function () { clearInterval(iv); });
    draw();
  } };

  /* Scan du corps guidé */
  TOOLS.scan = { nom: 'Scan du corps', em: '🧘', porte: 'sommeil', run: function (box) {
    var Z = D.sommeil.zones, st = { dur: 20, i: -1, iv: null };
    box.innerHTML = '<div class="stage"><div class="seg" id="dr"><button data-v="20" aria-pressed="true">' + t('court') + ' · 7 min</button><button data-v="26" aria-pressed="false">' + t('long') + ' · 10 min</button></div><div class="phase" id="zn">' + t('pret') + '</div><ul class="tags" id="zl" style="justify-content:center;list-style:none;padding:0">' + Z.map(function (z) { return '<li class="tag">' + esc(z) + '</li>'; }).join('') + '</ul><div class="row c"><button class="btn main" id="go">▶ ' + t('commencer') + '</button><button class="btn ghost small" id="blk">⬛ ' + t('ecran_noir') + '</button></div></div>';
    $('dr').querySelectorAll('button').forEach(function (b) { b.onclick = function () { st.dur = Number(b.dataset.v); $('dr').querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', String(y === b)); }); }; });
    $('blk').onclick = blackout;
    function show() { $('zn').textContent = Z[st.i] || '✔ ' + t('termine'); $('zl').querySelectorAll('li').forEach(function (l, k) { l.classList.toggle('on', k === st.i); }); }
    $('go').onclick = function () { audio(); st.i = 0; show(); tone(330, 1.4, .06); clearInterval(st.iv); st.iv = setInterval(function () { if (!$('zn')) return clearInterval(st.iv); st.i++; if (st.i >= Z.length) { clearInterval(st.iv); show(); var d = day(); d.done.scan = true; save(); return; } show(); tone(330, 1.4, .06); }, st.dur * 1000); };
    onLeave(function () { clearInterval(st.iv); });
  } };

  /* Mélange mental */
  TOOLS.melange = { nom: 'Mélange mental', em: '🔀', porte: 'sommeil', run: function (box) {
    var W = D.sommeil.mots_melange;
    box.innerHTML = '<div class="stage"><div class="bigtime" id="w" style="letter-spacing:.15em">' + W[0] + '</div><button class="btn" id="nw">🎲 ' + t('un_autre_mot') + '</button></div>';
    $('nw').onclick = function () { var c = $('w').textContent, w = c; while (w === c) w = W[Math.floor(Math.random() * W.length)]; $('w').textContent = w; };
  } };

  /* Journal d'endormissement */
  TOOLS.endormi = { nom: 'Mon endormissement', em: '🛏️', porte: 'sommeil', run: function (box) {
    var d = day();
    box.innerHTML = '<div class="fields"><label class="f">' + t('endormi_en') + '<input class="inp" type="number" min="0" id="e" value="' + (d.endormi || '') + '"></label><label class="f">' + t('heure_lever') + '<input class="inp" type="time" id="l" value="' + (d.lever || '') + '"></label><label class="f">' + t('qualite_nuit') + '<select class="inp" id="q">' + ['', '😫', '😕', '🙂', '😃', '🤩'].map(function (e, i) { return '<option value="' + (i || '') + '"' + (d.nuit === i ? ' selected' : '') + '>' + (i ? e + ' ' + i : '–') + '</option>'; }).join('') + '</select></label></div><div class="saved" id="sv"></div>';
    ['e', 'l', 'q'].forEach(function (k) { $(k).oninput = $(k).onchange = function () { var dd = day(); dd.endormi = $('e').value === '' ? undefined : Number($('e').value); dd.lever = $('l').value; dd.nuit = $('q').value ? Number($('q').value) : undefined; save(); $('sv').textContent = '✔ ' + t('enregistre'); }; });
  } };

  /* ---------- Fiches de révision ---------- */
  var BOX_DAYS = [0, 1, 3, 7, 14, 30, 60];
  function cardsOf(pid) {
    if (pid === 'perso') return S.mesCartes.map(function (c) { return { id: c.id, q: c.q, r: c.r, p: 'perso' }; });
    var p = D.fiches.paquets.find(function (x) { return x.id === pid; });
    return p ? p.cartes.map(function (c, i) { return { id: pid + '-' + i, q: c[0], r: c[1], p: pid }; }) : [];
  }
  function allPacks() { return D.fiches.paquets.concat([{ id: 'perso', nom: t('mes_fiches'), em: '✍️' }]); }
  function due(c) { var s = S.cartes[c.id]; return !s || s.due <= todayStr(); }
  VIEWS.fiches = function () {
    var body = blocks(D.fiches.intro) + '<a class="btn main big" href="#reviser/tout">🃏 ' + t('reviser_tout') + ' (' + allPacks().reduce(function (a, p) { return a + cardsOf(p.id).filter(due).length; }, 0) + ')</a>' +
      '<h2>' + t('mes_paquets') + '</h2>' + allPacks().map(function (p) {
        var cs = cardsOf(p.id), dn = cs.filter(due).length, known = cs.filter(function (c) { return (S.cartes[c.id] || {}).box >= 3; }).length;
        return '<a class="item" href="#paquet/' + p.id + '"><span class="em">' + p.em + '</span><div><b>' + esc(p.nom) + '</b><span class="d">' + cs.length + ' ' + t('fiches') + ' · ' + dn + ' ' + t('a_revoir') + ' · ' + known + ' ' + t('bien_sues') + '</span></div><span class="go">→</span></a>';
      }).join('') +
      '<div class="card note"><h3>✍️ ' + t('creer_fiche') + '</h3><div class="fields"><label class="f">' + t('question') + '<textarea class="inp" id="q" rows="2"></textarea></label><label class="f">' + t('reponse') + '<textarea class="inp" id="r" rows="2"></textarea></label></div><p></p><button class="btn main" id="add">+ ' + t('ajouter') + '</button></div>' +
      '<h2>📲 Anki</h2>' + blocks(D.fiches.anki) + '<button class="btn" id="exp">⬇️ ' + t('exporter_anki') + '</button>' + linksHtml(D.fiches.liens);
    page(t('nav_fiches'), t('fiches_sous'), body);
    $('add').onclick = function () { var q = $('q').value.trim(), r = $('r').value.trim(); if (!q || !r) return toast(t('remplis_les_deux')); S.mesCartes.push({ id: 'm' + Date.now().toString(36), q: q, r: r }); save(); toast('✔ ' + t('fiche_ajoutee')); route(); };
    $('exp').onclick = exportAnki;
  };
  VIEWS.paquet = function (pid) {
    var p = allPacks().find(function (x) { return x.id === pid; }); if (!p) return VIEWS.fiches();
    var cs = cardsOf(pid);
    page(p.nom, t('nav_fiches'), '<a class="btn main big" href="#reviser/' + pid + '">🃏 ' + t('reviser_paquet') + ' (' + cs.filter(due).length + ')</a><h2>' + t('toutes_les_fiches') + '</h2>' +
      (cs.map(function (c) { return '<details><summary>' + esc(c.q) + '</summary><p>' + md(c.r) + '</p>' + (pid === 'perso' ? '<button class="btn small ghost" data-del="' + c.id + '">🗑 ' + t('supprimer') + '</button>' : '') + '</details>'; }).join('') || '<div class="empty">' + t('pas_de_fiche') + '</div>'));
    document.querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function () { ask(t('confirmer_suppr'), function () { S.mesCartes = S.mesCartes.filter(function (c) { return c.id !== b.dataset.del; }); delete S.cartes[b.dataset.del]; save(); route(); }); }; });
  };
  VIEWS.reviser = function (pid) {
    var cs = (pid === 'tout' ? allPacks().reduce(function (a, p) { return a.concat(cardsOf(p.id)); }, []) : cardsOf(pid)).filter(due);
    cs = shuffle(cs).slice(0, 20);
    var i = 0, again = [];
    page(t('revision'), '', '<div id="rv"></div>');
    function draw() {
      if (i >= cs.length && again.length) { cs = cs.concat(again); again = []; }
      if (i >= cs.length) { $('rv').innerHTML = '<div class="card tape center"><h1>🎉 ' + t('revision_finie') + '</h1><p>' + t('revision_finie_d') + '</p><a class="btn main" href="#fiches">' + t('retour_fiches') + '</a></div>'; var d = day(); d.done.fiches = true; save(); return; }
      var c = cs[i];
      $('rv').innerHTML = '<p class="label center">' + (i + 1) + ' / ' + cs.length + '</p><div class="flash" id="fc"><div class="q">' + md(c.q) + '</div><div class="a" id="ans" hidden>' + md(c.r) + '</div><div class="small muted" id="hint">👆 ' + t('touche_pour_reponse') + '</div></div><div class="grade" id="gr" hidden><button class="btn" data-g="0">😵 ' + t('pas_su') + '</button><button class="btn" data-g="1">🤔 ' + t('difficile') + '</button><button class="btn main" data-g="2">😎 ' + t('je_savais') + '</button></div>';
      $('fc').onclick = function () { $('ans').hidden = false; $('hint').hidden = true; $('gr').hidden = false; };
      document.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () {
        var g = Number(b.dataset.g), s = S.cartes[c.id] || { box: 0 };
        if (g === 0) { s.box = 0; again.push(c); } else if (g === 2) s.box = Math.min(6, s.box + 1);
        s.due = addDays(todayStr(), g === 0 ? 0 : g === 1 ? 1 : BOX_DAYS[s.box]); S.cartes[c.id] = s; save(); i++; draw();
      }; });
    }
    draw();
  };
  function exportAnki() {
    var rows = ['#separator:tab', '#html:false', '#tags column:3'];
    allPacks().forEach(function (p) { cardsOf(p.id).forEach(function (c) { rows.push([c.q, c.r, 'FlowVitalite::' + p.id].map(function (x) { return String(x).replace(/[\t\n]+/g, ' ').replace(/\*\*/g, ''); }).join('\t')); }); });
    download('flow-vitalite-fiches-anki.txt', rows.join('\n'), 'text/plain');
  }
  function download(name, text, type) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }

  /* ---------- Suivi : poids, IMC, scores ---------- */
  function bmiCat(b) { return D.ui.imc.find(function (c) { return b < c.max; }) || D.ui.imc[D.ui.imc.length - 1]; }
  VIEWS.suivi = function (sub) {
    var last = S.mesures[S.mesures.length - 1], h = Number(S.profil.taille) / 100;
    var bmi = last && h ? last.poids / (h * h) : 0, cat = bmi ? bmiCat(bmi) : null;
    var body = '<div class="card tape" id="imc"><h2 style="margin-top:0">⚖️ ' + t('imc_titre') + '</h2><p class="small muted">' + t('donnees_locales') + '</p>' +
      '<div class="fields"><label class="f">' + t('taille_cm') + '<input class="inp" type="number" id="h" min="100" max="230" value="' + esc(S.profil.taille) + '"></label></div>' +
      '<h3>' + t('nouvelle_pesee') + '</h3><div class="fields"><label class="f">' + t('date') + '<input class="inp" type="date" id="dt" value="' + todayStr() + '"></label><label class="f">' + t('poids_kg') + '<input class="inp" type="number" step="0.1" id="pd"></label><label class="f">' + t('tour_taille') + '<input class="inp" type="number" id="tt"></label></div><p></p><button class="btn main" id="addM">+ ' + t('enregistrer') + '</button>' +
      (bmi ? '<h3>' + t('ton_imc') + ' : <span class="mark">' + fmt(bmi) + '</span></h3><div class="bmi">' + D.ui.imc.map(function (c, k) { var lo = k ? D.ui.imc[k - 1].max : 15, hi = Math.min(c.max, 45); return '<i style="flex:' + (hi - lo) + ';background:' + c.c + '"></i>'; }).join('') + '<span class="cur" style="left:calc(' + Math.min(100, Math.max(0, (bmi - 15) / 30 * 100)) + '% - 2px)"></span></div><p><b>' + esc(cat.nom) + '</b> : ' + md(cat.texte) + '</p>' + waist(last) : '<p class="muted">' + t('imc_vide') + '</p>') +
      blocks(D.ui.imc_aide) + '</div>' +
      chartCard(t('mon_poids'), S.mesures.map(function (m) { return { k: m.date, v: m.poids }; }), 'var(--manger)', t('poids_aide')) +
      (S.mesures.length ? '<details><summary>' + t('mes_pesees') + ' (' + S.mesures.length + ')</summary>' + S.mesures.slice().reverse().map(function (m, k) { return '<div class="row" style="justify-content:space-between;border-bottom:1.5px dashed var(--soft);padding:4px 0"><span>' + esc(m.date) + ' · <b>' + fmt(m.poids) + ' kg</b>' + (m.tour ? ' · ' + m.tour + ' cm' : '') + '</span><button class="btn small ghost" data-dm="' + (S.mesures.length - 1 - k) + '">🗑</button></div>'; }).join('') + '</details>' : '') +
      '<h2>📈 ' + t('mes_scores') + '</h2><div class="card tape"><h3 style="margin-top:0">✍️ ' + t('noter_scores') + '</h3><p class="small muted">' + t('noter_scores_aide') + '</p><label class="f" style="max-width:220px">' + t('date') + '<input class="inp" type="date" id="sd" value="' + todayStr() + '"></label><p></p><div class="scoreform">' +
      D.ui.series.map(function (x) { var v = (S.journal[todayStr()] || {})[x.k]; return '<label class="f">' + esc(x.nom) + '<input class="inp" type="number" step="any" min="0" data-sk="' + x.k + '" value="' + (typeof v === 'number' ? v : '') + '" inputmode="decimal"></label>'; }).join('') +
      '</div><p></p><button class="btn main" id="saveS">✔ ' + t('enregistrer') + '</button></div>' +
      D.ui.series.map(function (s) { var pts = series(s.k); return pts.length ? chartCard(s.nom, pts, 'var(--' + s.c + ')', s.aide) : ''; }).join('') +
      '<h2>💾 ' + t('sauvegarde') + '</h2><p>' + t('sauvegarde_aide') + '</p><div class="row"><button class="btn" id="exp">⬇️ ' + t('exporter') + '</button><label class="btn">⬆️ ' + t('importer') + '<input type="file" id="imp" accept=".json,application/json" hidden></label><button class="btn ghost" id="rst">🗑 ' + t('tout_effacer') + '</button></div>';
    page(t('nav_suivi'), t('suivi_sous'), body);
    if (sub === 'imc') setTimeout(function () { $('imc').scrollIntoView(); }, 50);
    $('h').oninput = function () { S.profil.taille = $('h').value; save(); };
    $('sd').onchange = function () { var j = S.journal[$('sd').value] || {}; document.querySelectorAll('[data-sk]').forEach(function (i) { var v = j[i.dataset.sk]; i.value = typeof v === 'number' ? v : ''; }); };
    $('saveS').onclick = function () { var d = day($('sd').value || todayStr()), n = 0; document.querySelectorAll('[data-sk]').forEach(function (i) { if (i.value === '') { delete d[i.dataset.sk]; return; } var v = Number(String(i.value).replace(',', '.')); if (!isNaN(v)) { d[i.dataset.sk] = v; n++; } }); save(); toast('✔ ' + n + ' ' + t('scores_enregistres')); route(); };
    $('h').onchange = function () { S.profil.taille = $('h').value; save(); route(); };
    $('addM').onclick = function () { var p = Number($('pd').value); if (!p || p < 25 || p > 350) return toast(t('poids_invalide')); S.mesures.push({ date: $('dt').value || todayStr(), poids: p, tour: Number($('tt').value) || undefined }); S.mesures.sort(function (a, b) { return a.date < b.date ? -1 : 1; }); save(); toast('✔ ' + t('enregistre')); route(); };
    document.querySelectorAll('[data-dm]').forEach(function (b) { b.onclick = function () { ask(t('confirmer_suppr'), function () { S.mesures.splice(Number(b.dataset.dm), 1); save(); route(); }); }; });
    $('exp').onclick = function () { download('flow-vitalite-sauvegarde-' + todayStr() + '.json', JSON.stringify(S, null, 1), 'application/json'); };
    $('imp').onchange = function (e) { var f = e.target.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { try { var o = JSON.parse(r.result); if (!o || !o.v) throw 0; S = Object.assign(blank(), o); save(); toast('✔ ' + t('importe')); route(); } catch (err) { toast(t('fichier_invalide')); } }; r.readAsText(f); };
    $('rst').onclick = function () { ask(t('confirmer_tout_effacer'), function () { try { localStorage.removeItem(KEY); } catch (e) { } S = blank(); S.onboard = true; save(); route(); }); };
  };
  function waist(m) {
    var h = Number(S.profil.taille);
    if (!m || !m.tour || !h) return '';
    var r = m.tour / h, k = r >= .6 ? 2 : r >= .5 ? 1 : 0;
    return '<p>📏 ' + t('tour_taille') + ' : <b>' + m.tour + ' cm</b> ÷ ' + h + ' cm = <b>' + fmt(r, 2) + '</b> : ' + md(D.ui.tour_taille[k]) + '</p>';
  }
  function series(k) { return Object.keys(S.journal).sort().map(function (d) { return { k: d, v: S.journal[d][k] }; }).filter(function (p) { return typeof p.v === 'number'; }).slice(-30); }
  function chartCard(title, pts, color, hint) {
    if (!pts.length) return '';
    var W = 640, H = 180, L = 40, R = 12, Tp = 12, B = 28, vs = pts.map(function (p) { return p.v; }), lo = Math.min.apply(null, vs), hi = Math.max.apply(null, vs);
    if (lo === hi) { lo = Math.max(0, lo - 1); hi += 1; } var pad = (hi - lo) * .12; lo = Math.max(0, lo - pad); hi += pad;
    var x = function (i) { return pts.length === 1 ? (L + (W - L - R) / 2) : L + i * (W - L - R) / (pts.length - 1); }, y = function (v) { return Tp + (H - Tp - B) * (1 - (v - lo) / (hi - lo)); };
    var g = '';
    for (var i = 0; i <= 3; i++) { var v = lo + (hi - lo) * i / 3, yy = y(v); g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '" stroke="var(--soft)" stroke-dasharray="4 4"/><text x="' + (L - 6) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="12" fill="var(--pencil)">' + fmt(v) + '</text>'; }
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.v).toFixed(1); }).join(' ');
    g += '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" filter="url(#rough)"/>';
    pts.forEach(function (p, i) { g += '<circle cx="' + x(i) + '" cy="' + y(p.v) + '" r="' + (i === pts.length - 1 ? 6 : 4) + '" fill="' + color + '"/>'; });
    var lab = function (i) { var a = pts[i].k.split('-'); return Number(a[2]) + '/' + Number(a[1]); };
    (pts.length <= 6 ? pts.map(function (_, i) { return i; }) : [0, Math.floor((pts.length - 1) / 2), pts.length - 1]).forEach(function (i) { g += '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="12" fill="var(--pencil)">' + lab(i) + '</text>'; });
    return '<div class="card chart"><h3 style="margin-top:0">' + esc(title) + '</h3><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(title) + '">' + g + '</svg><p class="small muted">' + md(hint || '') + '</p></div>';
  }

  /* ---------- Exercices dessinés ---------- */
  VIEWS.exos = function () { page(t('exos_dessins'), t('porte_bouger'), '<p>' + t('exos_dessins_d') + '</p>' + exoGrid()); };
  VIEWS.exo = function (id) {
    var e = exoData(id); if (!e) return VIEWS.exos();
    var body = '<div class="card tape" style="--tape:var(--bouger)"><h1>' + esc(e.nom) + '</h1>' + (e.resume ? '<p class="hand">' + md(e.resume) + '</p>' : '') +
      '<div class="animbox">' + DS.anim(id) + '<span class="small muted">▶ ' + t('animation') + '</span></div>' + (DS.n(id) > 1 ? exoFig(id) : '') + '</div>' +
      '<h2>' + t('comment_faire') + '</h2><div class="stepfigs">' + e.etapes.map(function (x, k) { var f = (e.figs || [])[k]; return '<div class="stepfig">' + (f ? '<figure>' + DS.etape(id, f) + '</figure>' : '') + '<div><span class="num">' + (k + 1) + '</span> ' + stepHtml(x) + '</div></div>'; }).join('') + '</div>' +
      (e.erreurs ? blocks([{ warn: e.erreurs, titre: t('erreurs_a_eviter') }]) : '') +
      (e.respire ? '<p>🌬️ <b>' + t('respiration') + ' :</b> ' + md(e.respire) + '</p>' : '') +
      (e.facile ? '<div class="card alt"><h3>🐢 ' + t('plus_facile') + '</h3><p>' + md(e.facile) + '</p></div>' : '') +
      (e.dur ? '<div class="card"><h3>🔥 ' + t('plus_dur') + '</h3><p>' + md(e.dur) + '</p></div>' : '') +
      '<p><a class="btn" href="#exos">✏️ ' + t('tous_les_exos') + '</a></p>';
    page(e.nom, t('porte_bouger'), body);
  };

  /* ---------- Le mental : volonté, résilience, dangers, aide ---------- */
  VIEWS.mental = function () {
    var M = D.mental;
    var body = '<div style="--c:var(--mental)" class="doodle">' + icon('etoile', 90) + '</div>' + blocks(M.intro) +
      M.themes.map(function (x) { return '<a class="item" href="#theme/' + x.id + '"><span class="em">' + x.em + '</span><div><b>' + esc(x.nom) + '</b><span class="d">' + esc(x.resume) + '</span></div><span class="go">→</span></a>'; }).join('') + blocks(M.fin);
    page(t('porte_mental'), t('porte_mental_s'), body);
  };
  VIEWS.theme = function (id) {
    var x = D.mental.themes.find(function (y) { return y.id === id; }); if (!x) return VIEWS.mental();
    page(x.nom, t('porte_mental'), '<div class="card tape" style="--tape:var(--mental)"><h1>' + x.em + ' ' + esc(x.nom) + '</h1><p class="hand">' + md(x.resume) + '</p></div>' + blocks(x.texte) + (x.liens ? linksHtml(x.liens) : ''));
  };

  /* ---------- Partager et soutenir ---------- */
  VIEWS.partager = function () {
    var body = '<div class="card tape center"><h1>💛 ' + t('partager_titre') + '</h1><p>' + t('partager_texte') + '</p><img class="qrbig" src="icons/qr.svg" alt="' + t('qr_alt') + '"><p class="small muted">' + t('qr_aide') + '</p>' +
      '<div class="row c"><button class="btn main" id="sh">📤 ' + t('partager_lien') + '</button><button class="btn" id="cp">📋 ' + t('copier_lien') + '</button></div><p class="small" id="cpok"></p></div>' +
      '<div class="card note center"><h2 style="margin-top:0">☕ ' + t('soutenir') + '</h2><p>' + t('soutenir_d') + '</p><a class="btn main big" href="' + SITE.dons + '" target="_blank" rel="noopener">☕ Ko-fi ↗</a><p class="small muted">' + t('dons_majeurs') + '</p></div>' +
      '<div class="card"><h3 style="margin-top:0">🧩 ' + t('autres_applis') + '</h3>' + linkRow({ type: 'site', nom: 'Analyse comportementale', url: SITE.site + 'analyse-comportementale/', texte: t('lien_analyse') }) + linkRow({ type: 'site', nom: t('toutes_mes_applis'), url: SITE.site, texte: t('toutes_mes_applis_d') }) + '</div>';
    page(t('partager_court'), '', body);
    $('sh').onclick = function () {
      var data = { title: 'Flow Vitalité', text: t('partager_message'), url: SITE.url };
      if (navigator.share) navigator.share(data).catch(function () { }); else copy();
    };
    $('cp').onclick = copy;
    function copy() {
      var ok = function () { $('cpok').textContent = '✔ ' + t('lien_copie') + ' : ' + SITE.url; };
      try { navigator.clipboard.writeText(SITE.url).then(ok, function () { $('cpok').textContent = SITE.url; }); } catch (e) { $('cpok').textContent = SITE.url; }
    }
  };

  /* ---------- Plus : liens, aide, réglages, à propos ---------- */
  VIEWS.plus = function () {
    var body = [['#partager', '💛', t('partager_titre'), t('partager_accroche')], ['#mental', '💪', t('porte_mental'), t('porte_mental_s')], ['#exos', '✏️', t('exos_dessins'), t('exos_dessins_d')], ['#liens', '🔗', t('liens_titre'), t('liens_d')], ['#page/aide', '❓', t('aide_titre'), t('aide_d')], ['#page/installer', '📲', t('installer_titre'), t('installer_d')], ['#page/apropos', 'ℹ️', t('apropos_titre'), t('apropos_d')]].map(function (a) { return '<a class="item" href="' + a[0] + '"><span class="em">' + a[1] + '</span><div><b>' + a[2] + '</b><span class="d">' + a[3] + '</span></div><span class="go">→</span></a>'; }).join('') +
      '<div class="card"><h3 style="margin-top:0">⚙️ ' + t('reglages') + '</h3><label class="f">' + t('ton_prenom') + '<input class="inp" id="pr" value="' + esc(S.prenom) + '"></label><p></p><div class="seg" id="th"><button data-v="" aria-pressed="' + (!S.theme) + '">🖥️ ' + t('auto') + '</button><button data-v="light" aria-pressed="' + (S.theme === 'light') + '">☀️ ' + t('jour_theme') + '</button><button data-v="dark" aria-pressed="' + (S.theme === 'dark') + '">🌙 ' + t('nuit_theme') + '</button></div><p></p><p class="label">🌐 ' + t('langue') + '</p>' + langSeg() + '<p></p><button class="btn ghost small" id="onb">👋 ' + t('revoir_presentation') + '</button></div>' +
      '<div class="card center"><h3 style="margin-top:0">🔄 ' + t('maj_titre') + '</h3><p>' + t('maj_version') + ' <b>' + APP_VERSION + '</b></p><button class="btn main" id="majbtn">' + t('maj_verifier') + '</button><p class="small muted" id="majetat"></p></div>' +
      '<div class="card note center"><h3>☕ ' + t('soutenir') + '</h3><p>' + t('soutenir_d') + '</p><a class="btn main" href="' + SITE.dons + '" target="_blank" rel="noopener">Ko-fi ↗</a></div>';
    page(t('nav_plus'), '', body);
    $('pr').oninput = function () { S.prenom = $('pr').value.trim(); save(); };
    $('th').querySelectorAll('button').forEach(function (b) { b.onclick = function () { S.theme = b.dataset.v; save(); applyTheme(); route(); }; });
    $('onb').onclick = function () { S.onboard = false; save(); route(); }; bindLang();
    $('majbtn').onclick = function () { checkUpdate(true); };
  };
  VIEWS.liens = function () {
    page(t('liens_titre'), t('liens_d'), blocks(D.liens.intro) + '<p>' + [0, 1, 2, 3].map(function (c) { return '<span class="cost c' + c + '">' + t('cout_' + COSTS[c]) + '</span>'; }).join(' ') + '</p>' + D.liens.categories.map(function (c) { return '<h2>' + c.em + ' ' + esc(c.nom) + '</h2>' + c.liens.slice().sort(byCost).map(linkRow).join(''); }).join(''));
  };
  VIEWS.page = function (id) {
    var p = (D.ui.pages || {})[id]; if (!p) return VIEWS.plus();
    var txt = JSON.parse(JSON.stringify(p.texte).replace(/\{version\}/g, APP_VERSION).replace(/\{dons\}/g, SITE.dons).replace(/\{site\}/g, SITE.site).replace(/\{contact\}/g, SITE.contact));
    page(p.titre, '', blocks(txt));
  };

  /* ---------- Démarrage ---------- */
  applyTheme();
  /* Chaque fichier est chargé dans la langue choisie ; s'il n'existe pas encore, on prend le français. L'interface (ui) fusionne les deux : un texte non traduit reste en français. */
  function getJson(l, f) { return fetch('data/' + l + '/' + f + '.json').then(function (r) { if (!r.ok) throw new Error(f); return r.json(); }); }
  Promise.all(FILES.map(function (f) {
    if (LANG === 'fr') return getJson('fr', f).then(function (j) { D[f] = j; });
    return Promise.all([getJson('fr', f), READY[LANG].indexOf(f) >= 0 ? getJson(LANG, f).catch(function () { return null; }) : Promise.resolve(null)]).then(function (r) {
      if (!r[1]) { D[f] = r[0]; return; }
      if (f === 'ui') { var u = Object.assign({}, r[0], r[1]); u.textes = Object.assign({}, r[0].textes, r[1].textes); D[f] = u; } else D[f] = r[1];
    });
  }))
    .then(function () { T = D.ui.textes; route(); })
    .catch(function (e) { app.innerHTML = '<main><div class="card warn"><h3>Oups</h3><p>' + (LANG === 'fr' ? 'Le contenu n\'a pas pu être chargé (' : 'The content could not be loaded (') + esc(e.message) + (LANG === 'fr' ? '). Vérifie ta connexion et recharge la page.' : '). Check your connection and reload the page.') + '</p></div></main>'; });
  function setLang(l) { S.lang = l; save(); location.reload(); }
  function langSeg() { return '<div class="seg" id="lng">' + [['fr', '🇫🇷 Français'], ['en', '🇬🇧 English'], ['es', '🇪🇸 Español']].map(function (x) { return '<button data-l="' + x[0] + '" aria-pressed="' + (LANG === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  function bindLang() { var z = $('lng'); if (z) z.querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (b.dataset.l !== LANG) setLang(b.dataset.l); }; }); }

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      SWREG = reg;
      if (reg.waiting && navigator.serviceWorker.controller) showUpdate(reg.waiting);
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') reg.update().catch(function () { }); });
      setInterval(function () { reg.update().catch(function () { }); }, 30 * 60 * 1000);
      reg.addEventListener('updatefound', function () { var w = reg.installing; w && w.addEventListener('statechange', function () { if (w.state === 'installed' && navigator.serviceWorker.controller) showUpdate(w); }); });
    }).catch(function () { });
    var reloaded = false; navigator.serviceWorker.addEventListener('controllerchange', function () { if (!reloaded) { reloaded = true; location.reload(); } });
  }
  var SWREG = null;
  function checkUpdate(manual) {
    var et = $('majetat'); if (et) et.textContent = t('maj_recherche');
    if (!SWREG) { if (et) et.textContent = t('maj_ok'); return; }
    SWREG.update().then(function () {
      setTimeout(function () {
        if (SWREG.waiting || SWREG.installing) { if (et) et.textContent = t('maj_dispo'); if (SWREG.waiting) showUpdate(SWREG.waiting); }
        else if (et) et.textContent = t('maj_ok');
      }, 1500);
    }).catch(function () { if (et) et.textContent = t('maj_horsligne'); });
  }
  function showUpdate(w) { if (document.querySelector('.update')) return; var b = document.createElement('div'); b.className = 'update'; b.innerHTML = '<span class="label">✨ ' + t('maj_dispo') + '</span><button class="btn small main">' + t('mettre_a_jour') + '</button>'; b.querySelector('button').onclick = function () { w.postMessage('skipWaiting'); }; document.body.appendChild(b); }
})();
