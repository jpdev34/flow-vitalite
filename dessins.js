/* Flow Vitalité : petits dessins « au crayon » des exercices (bonshommes en fil de fer).
   Points d'une pose : hd = tête, n = épaules, p = bassin, c1/m1 = coude/main côté loin, c2/m2 = côté près,
   g1/f1/o1 = genou/pied/orteils côté loin, g2/f2/o2 = côté près. Si c2, g2… manquent, on reprend c1, g1…
   props : chaise, chaiseD (chaise à droite), mur, marche. curve : point de contrôle du dos (dos rond/creux). */
(function () {
  'use strict';
  var debout = { hd: [60, 14], n: [60, 23], p: [60, 52], c1: [61, 38], m1: [62, 52], g1: [60, 72], f1: [60, 92], o1: [67, 92] };
  var planche = { hd: [87, 66], n: [78, 70], p: [50, 80], c1: [78, 81], m1: [78, 92], g1: [34, 85], f1: [18, 90] };
  var accroupi = { hd: [66, 30], n: [62, 38], p: [44, 64], c1: [74, 40], m1: [86, 40], g1: [64, 66], f1: [60, 92], o1: [67, 92] };
  var saut = { hd: [60, 10], n: [60, 19], p: [60, 47], c1: [64, 8], m1: [67, -2], c2: [56, 8], m2: [53, -2], g1: [61, 65], f1: [62, 84], o1: [68, 85] };
  function mix(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }

  var POSES = {
    'jumping-jacks': [
      { hd: [60, 14], n: [60, 23], p: [60, 52], c1: [54, 37], m1: [52, 51], c2: [66, 37], m2: [68, 51], g1: [57, 72], f1: [56, 92], g2: [63, 72], f2: [64, 92], face: 1 },
      { hd: [60, 14], n: [60, 23], p: [60, 52], c1: [50, 14], m1: [46, 3], c2: [70, 14], m2: [74, 3], g1: [52, 72], f1: [44, 92], g2: [68, 72], f2: [76, 92], face: 1, extra: ['M40 30q-6 -14 4 -24', 'M80 30q6 -14 -4 -24'] }
    ],
    'squat': [
      mix(debout, { hd: [58, 14], n: [58, 23], p: [58, 52], c1: [70, 25], m1: [82, 25], g1: [58, 72], f1: [58, 92], o1: [65, 92] }),
      mix(accroupi, { extra: ['M30 50v14', 'M26 60l4 5 4 -5'] })
    ],
    'lever-chaise': [
      { props: ['chaise'], hd: [52, 23], n: [50, 31], p: [46, 60], c1: [62, 42], m1: [52, 38], g1: [68, 62], f1: [68, 92], o1: [75, 92] },
      { props: ['chaise'], hd: [62, 14], n: [62, 23], p: [62, 52], c1: [72, 38], m1: [62, 36], g1: [63, 72], f1: [64, 92], o1: [71, 92] }
    ],
    'pompes-mur': [
      { props: ['mur'], hd: [83, 23], n: [78, 30], p: [59, 61], c1: [89, 31], m1: [100, 32], g1: [50, 76], f1: [40, 92], o1: [47, 92] },
      { props: ['mur'], hd: [92, 28], n: [86, 34], p: [63, 62], c1: [88, 46], m1: [100, 36], g1: [51, 76], f1: [40, 92], o1: [47, 92] }
    ],
    'pompes-genoux': [
      { hd: [88, 59], n: [80, 64], p: [56, 78], c1: [80, 78], m1: [80, 92], g1: [42, 91], f1: [26, 82] },
      { hd: [91, 78], n: [82, 80], p: [58, 84], c1: [72, 79], m1: [82, 92], g1: [42, 91], f1: [26, 82] }
    ],
    'pompes': [
      planche,
      { hd: [89, 81], n: [80, 83], p: [50, 86.5], c1: [70, 80], m1: [80, 92], g1: [34, 88], f1: [18, 90] }
    ],
    'gainage': [
      { hd: [88, 72], n: [80, 76], p: [58, 82], c1: [80, 92], m1: [94, 92], g1: [44, 91], f1: [28, 82] },
      { hd: [88, 72], n: [80, 76], p: [52, 82], c1: [80, 92], m1: [94, 92], g1: [34, 86], f1: [16, 90], extra: ['M16 70h78'] }
    ],
    'pont-fessier': [
      { hd: [14, 85], n: [24, 88], p: [54, 89], c1: [38, 90], m1: [50, 91], g1: [70, 70], f1: [80, 91] },
      { hd: [14, 85], n: [24, 88], p: [52, 72], c1: [38, 90], m1: [50, 91], g1: [72, 64], f1: [80, 91], extra: ['M52 86v-10', 'M48 80l4 -5 4 5'] }
    ],
    'fentes': [
      { hd: [60, 14], n: [60, 23], p: [60, 52], c1: [52, 38], m1: [60, 50], g1: [60, 72], f1: [60, 92], o1: [67, 92] },
      { hd: [58, 30], n: [58, 39], p: [58, 66], c1: [50, 52], m1: [58, 64], g1: [50, 88], f1: [36, 90], g2: [78, 66], f2: [78, 92], o2: [85, 92] }
    ],
    'montees-genoux': [
      { hd: [60, 14], n: [60, 23], p: [60, 52], c1: [68, 34], m1: [74, 25], c2: [53, 37], m2: [50, 49], g1: [60, 72], f1: [60, 92], o1: [67, 92], g2: [78, 50], f2: [78, 70], o2: [84, 72] },
      { hd: [60, 14], n: [60, 23], p: [60, 52], c1: [53, 37], m1: [50, 49], c2: [68, 34], m2: [74, 25], g1: [78, 50], f1: [78, 70], o1: [84, 72], g2: [60, 72], f2: [60, 92], o2: [67, 92] }
    ],
    'marche': [
      { hd: [62, 14], n: [61, 23], p: [60, 52], c1: [66, 36], m1: [70, 48], c2: [55, 37], m2: [52, 49], g1: [54, 72], f1: [48, 92], o1: [55, 92], g2: [66, 72], f2: [70, 92], o2: [77, 92] },
      { hd: [62, 14], n: [61, 23], p: [60, 52], c1: [55, 37], m1: [52, 49], c2: [66, 36], m2: [70, 48], g1: [66, 72], f1: [70, 92], o1: [77, 92], g2: [54, 72], f2: [48, 92], o2: [55, 92] }
    ],
    'talons-fesses': [
      { hd: [60, 14], n: [60, 23], p: [60, 52], c1: [66, 36], m1: [72, 28], c2: [54, 37], m2: [52, 48], g1: [61, 72], f1: [46, 60], g2: [60, 72], f2: [60, 92], o2: [67, 92] },
      { hd: [60, 14], n: [60, 23], p: [60, 52], c1: [54, 37], m1: [52, 48], c2: [66, 36], m2: [72, 28], g1: [60, 72], f1: [60, 92], o1: [67, 92], g2: [61, 72], f2: [46, 60] }
    ],
    'pointes-pieds': [
      { props: ['chaiseD'], hd: [58, 14], n: [58, 23], p: [58, 52], c1: [68, 34], m1: [80, 38], g1: [58, 72], f1: [58, 92], o1: [65, 92] },
      { props: ['chaiseD'], hd: [58, 8], n: [58, 17], p: [58, 46], c1: [68, 28], m1: [80, 38], g1: [58, 66], f1: [60, 86], o1: [66, 92], extra: ['M44 86v-12', 'M40 78l4 -5 4 5'] }
    ],
    'superman': [
      { hd: [89, 88], n: [80, 90], p: [52, 91], c1: [94, 90], m1: [108, 90], g1: [34, 91], f1: [18, 91] },
      { hd: [87, 82], n: [78, 87], p: [52, 91], c1: [93, 80], m1: [107, 74], g1: [35, 86], f1: [20, 80] }
    ],
    'gainage-lateral': [
      { hd: [88, 56], n: [80, 62], p: [54, 76], c1: [80, 90], m1: [94, 90], c2: [70, 56], m2: [62, 70], g1: [40, 90], f1: [26, 82] },
      { hd: [88, 56], n: [80, 62], p: [52, 74], c1: [80, 90], m1: [94, 90], c2: [70, 56], m2: [60, 68], g1: [34, 82], f1: [16, 90] }
    ],
    'burpees': [
      { hd: [76, 50], n: [70, 56], p: [52, 74], c1: [72, 74], m1: [74, 92], g1: [66, 66], f1: [58, 92], o1: [65, 92] },
      planche,
      saut
    ],
    'mountain-climbers': [
      mix(planche, { g2: [66, 84], f2: [58, 92] }),
      mix(planche, { g1: [66, 84], f1: [58, 92], g2: [34, 85], f2: [18, 90] })
    ],
    'squat-saute': [accroupi, saut],
    'rotations-bras': [
      { hd: [60, 14], n: [60, 23], p: [60, 52], c1: [48, 24], m1: [36, 24], c2: [72, 24], m2: [84, 24], g1: [57, 72], f1: [56, 92], g2: [63, 72], f2: [64, 92], face: 1, extra: [[36, 24, 8], [84, 24, 8]] },
      { hd: [60, 14], n: [60, 23], p: [60, 52], c1: [48, 18], m1: [37, 14], c2: [72, 18], m2: [83, 14], g1: [57, 72], f1: [56, 92], g2: [63, 72], f2: [64, 92], face: 1 },
      { hd: [60, 14], n: [60, 23], p: [60, 52], c1: [48, 26], m1: [36, 32], c2: [72, 26], m2: [84, 32], g1: [57, 72], f1: [56, 92], g2: [63, 72], f2: [64, 92], face: 1 }
    ],
    'lever-genoux-assis': [
      { props: ['chaise'], hd: [52, 23], n: [50, 31], p: [46, 60], c1: [48, 46], m1: [44, 62], g1: [68, 62], f1: [68, 92], o1: [75, 92], g2: [68, 62], f2: [68, 92], o2: [75, 92] },
      { props: ['chaise'], hd: [52, 23], n: [50, 31], p: [46, 60], c1: [48, 46], m1: [44, 62], g1: [68, 62], f1: [68, 92], o1: [75, 92], g2: [66, 50], f2: [70, 74], o2: [76, 76] }
    ],
    'etirement-mollet': [
      { props: ['mur'], hd: [80, 24], n: [74, 30], p: [56, 56], c1: [88, 30], m1: [100, 30], g1: [45, 74], f1: [34, 92], o1: [41, 92], g2: [72, 70], f2: [70, 92], o2: [77, 92] }
    ],
    'etirement-cuisse': [
      { props: ['chaiseD'], hd: [58, 14], n: [58, 23], p: [58, 52], c1: [52, 40], m1: [47, 57], c2: [68, 34], m2: [80, 38], g1: [60, 72], f1: [46, 58], g2: [58, 72], f2: [58, 92], o2: [65, 92] }
    ],
    'etirement-ischio': [
      { props: ['marche'], hd: [79, 26], n: [72, 32], p: [52, 54], c1: [76, 46], m1: [70, 60], g1: [52, 73], f1: [52, 92], o1: [59, 92], g2: [67, 65], f2: [82, 76], o2: [84, 70] }
    ],
    'chat-vache': [
      { hd: [90, 74], n: [82, 66], p: [46, 66], c1: [83, 79], m1: [84, 92], g1: [46, 90], f1: [28, 91], curve: [64, 48] },
      { hd: [90, 58], n: [82, 66], p: [46, 66], c1: [83, 79], m1: [84, 92], g1: [46, 90], f1: [28, 91], curve: [64, 80] }
    ]
  };

  function pt(a) { return a[0] + ' ' + a[1]; }
  function seg(a, b, cls) { return a && b ? '<path class="' + cls + '" d="M' + pt(a) + 'L' + pt(b) + '"/>' : ''; }
  function props(list) {
    return (list || []).map(function (k) {
      if (k === 'chaise') return '<path class="pr" d="M30 64h24M32 64v28M52 64v28M30 64V36"/>';
      if (k === 'chaiseD') return '<path class="pr" d="M80 64h24M82 64v28M102 64v28M80 64V36"/>';
      if (k === 'mur') return '<path class="pr" d="M100 92V6M100 14l6 -6M100 30l6 -6M100 46l6 -6M100 62l6 -6M100 78l6 -6"/>';
      if (k === 'marche') return '<path class="pr" d="M74 78h30v14"/>';
      return '';
    }).join('');
  }
  /* Annotations : flèches, regard, fil, ronds, lignes, textes. Coordonnées du dessin (0-120 × 0-96). */
  function arrow(x1, y1, x2, y2) {
    var a = Math.atan2(y2 - y1, x2 - x1), l = 5, s = '';
    s += '<path class="note" d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '"/>';
    s += '<path class="note" d="M' + (x2 - l * Math.cos(a - .5)).toFixed(1) + ' ' + (y2 - l * Math.sin(a - .5)).toFixed(1) + 'L' + x2 + ' ' + y2 + 'L' + (x2 - l * Math.cos(a + .5)).toFixed(1) + ' ' + (y2 - l * Math.sin(a + .5)).toFixed(1) + '"/>';
    return s;
  }
  function notes(q, list) {
    return (list || []).map(function (n) {
      var P = function (k) { return typeof k === 'string' ? q[k] : k; };
      if (n.a === 'fleche') { var f = P(n.de), t = P(n.vers); return arrow(f[0] + (n.dx1 || 0), f[1] + (n.dy1 || 0), t[0] + (n.dx2 || 0), t[1] + (n.dy2 || 0)); }
      if (n.a === 'regard') { var h = q.hd, d = n.dx || 40; return '<circle class="note" cx="' + (h[0] + 3) + '" cy="' + (h[1] - 1) + '" r="1.4" style="fill:var(--bouger)"/>' + '<path class="note pt" d="M' + (h[0] + 5) + ' ' + (h[1] - 1) + 'L' + (h[0] + d) + ' ' + (h[1] - 1 + (n.dy || 0)) + '"/>' + arrow(h[0] + d - 6, h[1] - 1 + (n.dy || 0), h[0] + d, h[1] - 1 + (n.dy || 0)); }
      if (n.a === 'fil') { var t2 = q.hd; return '<path class="note pt" d="M' + t2[0] + ' ' + (t2[1] - 8) + 'V' + (t2[1] - 26) + '"/>' + arrow(t2[0], t2[1] - 16, t2[0], t2[1] - 27); }
      if (n.a === 'rond') { var c = P(n.at); return '<circle class="note" cx="' + c[0] + '" cy="' + c[1] + '" r="' + (n.r || 6) + '"/>'; }
      if (n.a === 'ligne') { var p1 = P(n.de), p2 = P(n.vers); return '<path class="note pt" d="M' + p1[0] + ' ' + (p1[1] + (n.dy || 0)) + 'L' + p2[0] + ' ' + (p2[1] + (n.dy || 0)) + '"/>'; }
      if (n.a === 'txt') { var x = P(n.at); return '<text x="' + x[0] + '" y="' + x[1] + '" font-size="' + (n.size || 10) + '" class="ntxt">' + n.s + '</text>'; }
      return '';
    }).join('');
  }
  var ZOOMS = { tete: ['hd'], pieds: ['f1', 'f2', 'o1', 'o2'], bras: ['n', 'c1', 'm1', 'c2', 'm2'], jambes: ['p', 'g1', 'f1', 'g2', 'f2'], buste: ['hd', 'n', 'p'] };
  function zoomBox(q, z) {
    var pts = (ZOOMS[z] || []).map(function (k) { return q[k]; }).filter(Boolean);
    if (!pts.length) return '0 -8 120 104';
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = Math.max(x1 - x0 + 30, 58), h = Math.max(y1 - y0 + 30, 50);
    if (w / h > 120 / 104) h = w * 104 / 120; else w = h * 120 / 104;
    return (cx - w / 2).toFixed(1) + ' ' + (cy - h / 2).toFixed(1) + ' ' + w.toFixed(1) + ' ' + h.toFixed(1);
  }
  /* Un croquis d'étape : { i: n° de la pose, zoom: 'tete'|'pieds'|'bras'|'jambes'|'buste', n: [annotations] } */
  function etape(id, spec) {
    var ps = POSES[id]; if (!ps || !spec) return '';
    var q = full(ps[spec.i || 0]);
    var vb = spec.zoom ? zoomBox(q, spec.zoom) : '0 -8 120 104';
    return '<svg class="fig' + (spec.zoom ? ' zoom' : '') + '" viewBox="' + vb + '" role="img" aria-hidden="true" filter="url(#rough)">' + body(q) + notes(q, spec.n) + '</svg>' + (spec.zoom ? '<span class="loupe" aria-hidden="true">🔍</span>' : '');
  }
  function full(P) { var q = {}; for (var k in P) q[k] = P[k]; ['c', 'm', 'g', 'f', 'o'].forEach(function (s) { if (!q[s + '2']) q[s + '2'] = q[s + '1']; }); return q; }
  function figure(P) { return '<svg class="fig" viewBox="0 -8 120 104" role="img" aria-hidden="true" filter="url(#rough)">' + body(full(P)) + '</svg>'; }
  function body(q) {
    var s = '<path class="sol" d="M4 93H116"/>' + props(q.props);
    s += seg(q.n, q.c1, 'loin') + seg(q.c1, q.m1, 'loin') + seg(q.p, q.g1, 'loin') + seg(q.g1, q.f1, 'loin') + seg(q.f1, q.o1, 'loin');
    s += q.curve ? '<path class="corps" d="M' + pt(q.p) + 'Q' + pt(q.curve) + ' ' + pt(q.n) + '"/>' : seg(q.p, q.n, 'corps');
    s += seg(q.p, q.g2, 'corps') + seg(q.g2, q.f2, 'corps') + seg(q.f2, q.o2, 'corps') + seg(q.n, q.c2, 'corps') + seg(q.c2, q.m2, 'corps');
    s += '<circle class="tete" cx="' + q.hd[0] + '" cy="' + q.hd[1] + '" r="7"/>';
    (q.extra || []).forEach(function (e) { s += typeof e === 'string' ? '<path class="mvt" d="' + e + '"/>' : '<circle class="mvt" cx="' + e[0] + '" cy="' + e[1] + '" r="' + e[2] + '"/>'; });
    return s;
  }
  /* Animation : le bonhomme passe d'une pose à l'autre en boucle (SVG animé, sans script). */
  function anim(id, dur) {
    var ps = POSES[id]; if (!ps) return '';
    if (ps.length < 2) return figure(ps[0]);
    var qs = ps.map(full).concat([full(ps[0])]), n = qs.length, D = dur || (ps.length * 1.3);
    var kt = qs.map(function (_, i) { return (i / (n - 1)).toFixed(3); }).join(';');
    function an(attr, vals) { return '<animate attributeName="' + attr + '" values="' + vals.join(';') + '" keyTimes="' + kt + '" dur="' + D + 's" repeatCount="indefinite" calcMode="spline" keySplines="' + qs.slice(1).map(function () { return '.45 0 .55 1'; }).join(';') + '"/>'; }
    function sg(a, b, cls) {
      if (!qs[0][a] || !qs[0][b]) return '';
      var v = qs.map(function (q) { var A = q[a] || q[b], B = q[b] || q[a]; return 'M' + pt(A) + 'L' + pt(B); });
      return '<path class="' + cls + '" d="' + v[0] + '">' + an('d', v) + '</path>';
    }
    var s = '<path class="sol" d="M4 93H116"/>' + props(qs[0].props);
    s += sg('n', 'c1', 'loin') + sg('c1', 'm1', 'loin') + sg('p', 'g1', 'loin') + sg('g1', 'f1', 'loin') + sg('f1', 'o1', 'loin');
    if (qs[0].curve) { var cv = qs.map(function (q) { return 'M' + pt(q.p) + 'Q' + pt(q.curve || [(q.p[0] + q.n[0]) / 2, (q.p[1] + q.n[1]) / 2]) + ' ' + pt(q.n); }); s += '<path class="corps" d="' + cv[0] + '">' + an('d', cv) + '</path>'; }
    else s += sg('p', 'n', 'corps');
    s += sg('p', 'g2', 'corps') + sg('g2', 'f2', 'corps') + sg('f2', 'o2', 'corps') + sg('n', 'c2', 'corps') + sg('c2', 'm2', 'corps');
    s += '<circle class="tete" cx="' + qs[0].hd[0] + '" cy="' + qs[0].hd[1] + '" r="7">' + an('cx', qs.map(function (q) { return q.hd[0]; })) + an('cy', qs.map(function (q) { return q.hd[1]; })) + '</circle>';
    return '<svg class="fig anim" viewBox="0 -8 120 104" role="img" aria-hidden="true" filter="url(#rough)">' + s + '</svg>';
  }
  /* Rendu : poses + légendes (légendes fournies par le fichier de langue) */
  function exo(id, legendes) {
    var ps = POSES[id]; if (!ps) return '';
    legendes = legendes || [];
    return '<div class="figs">' + ps.map(function (p, i) {
      return (i ? '<span class="figarrow" aria-hidden="true">→</span>' : '') + '<figure>' + figure(p) + (legendes[i] ? '<figcaption>' + legendes[i] + '</figcaption>' : '') + '</figure>';
    }).join('') + '</div>';
  }

  /* Dessins fixes (explications) */
  var FIXES = {
    'carte-mentale': '<svg class="dessin" viewBox="-14 0 348 200" role="img" aria-label="Exemple de carte mentale" filter="url(#rough)">' +
      '<g fill="none" stroke-width="3" stroke-linecap="round">' +
      '<path d="M160 100C120 90 100 60 70 50" stroke="var(--cerveau)"/><path d="M70 50l-30 -16M70 50l-34 10" stroke="var(--cerveau)" stroke-width="2"/>' +
      '<path d="M160 100C200 90 220 60 250 50" stroke="var(--manger)"/><path d="M250 50l30 -16M250 50l34 10" stroke="var(--manger)" stroke-width="2"/>' +
      '<path d="M160 100C120 112 100 140 70 152" stroke="var(--bouger)"/><path d="M70 152l-34 -6M70 152l-28 18" stroke="var(--bouger)" stroke-width="2"/>' +
      '<path d="M160 100C200 112 220 140 250 152" stroke="var(--sommeil)"/><path d="M250 152l34 -6M250 152l28 18" stroke="var(--sommeil)" stroke-width="2"/>' +
      '<ellipse cx="160" cy="100" rx="56" ry="26" fill="var(--hl-soft)" stroke="currentColor"/></g>' +
      '<g font-family="Caveat, cursive" font-size="17" fill="currentColor" text-anchor="middle">' +
      '<text x="160" y="106" font-size="21">LE SOMMEIL</text>' +
      '<text x="80" y="44">mémoire</text><text x="30" y="30" font-size="16">range</text><text x="26" y="66" font-size="16">trie</text>' +
      '<text x="240" y="44">écrans</text><text x="292" y="30" font-size="16">1 h avant</text><text x="296" y="66" font-size="16">lumière</text>' +
      '<text x="84" y="170">sieste</text><text x="24" y="150" font-size="16">10-20 min</text><text x="36" y="190" font-size="16">avant 15 h</text>' +
      '<text x="236" y="170">heures</text><text x="298" y="150" font-size="16">7 à 9 h</text><text x="290" y="190" font-size="16">même heure</text></g>' +
      '<g font-size="16"><text x="98" y="34">💡</text><text x="214" y="34">📱</text><text x="98" y="190">😴</text><text x="210" y="190">⏰</text></g></svg>',
    'schulte-regard': '<svg class="dessin" viewBox="0 0 220 150" role="img" aria-label="Le regard reste au centre de la grille" filter="url(#rough)"><g fill="none" stroke="currentColor" stroke-width="2.5">' +
      '<rect x="40" y="10" width="130" height="130" rx="6"/><path d="M66 10v130M92 10v130M118 10v130M144 10v130M40 36h130M40 62h130M40 88h130M40 114h130"/>' +
      '<rect x="92" y="62" width="26" height="26" fill="var(--hl-soft)"/></g>' +
      '<g font-family="Lexend, sans-serif" font-size="13" text-anchor="middle" fill="currentColor"><text x="53" y="28">7</text><text x="79" y="28">1</text><text x="105" y="28">19</text><text x="131" y="28">4</text><text x="157" y="28">12</text>' +
      '<text x="53" y="54">22</text><text x="79" y="54">10</text><text x="105" y="54">2</text><text x="131" y="54">16</text><text x="157" y="54">25</text>' +
      '<text x="53" y="80">5</text><text x="79" y="80">14</text><text x="105" y="80" font-weight="700">👁</text><text x="131" y="80">8</text><text x="157" y="80">3</text>' +
      '<text x="53" y="106">18</text><text x="79" y="106">24</text><text x="105" y="106">6</text><text x="131" y="106">20</text><text x="157" y="106">11</text>' +
      '<text x="53" y="132">9</text><text x="79" y="132">15</text><text x="105" y="132">21</text><text x="131" y="132">13</text><text x="157" y="132">17</text></g>' +
      '<g fill="none" stroke="var(--respirer)" stroke-width="2" stroke-dasharray="4 4"><path d="M105 72L79 28M105 72L105 46"/></g></svg>',
    'bruits': '<svg class="dessin" viewBox="0 0 380 120" role="img" aria-label="Bruit blanc, rose et brun" filter="url(#rough)"><g fill="none" stroke-width="2.5" stroke-linecap="round">' +
      '<path stroke="var(--pencil)" d="M10 30l4 -12 4 20 4 -16 4 14 4 -18 4 16 4 -12 4 18 4 -20 4 14 4 -10 4 16 4 -18 4 12 4 -14 4 18 4 -16 4 10 4 -12 4 16 4 -18 4 14 4 -10 4 12"/>' +
      '<path stroke="#e48bb0" d="M10 66c6 -8 8 8 14 -2s8 -10 14 2 8 8 14 -4 8 -6 14 4 8 6 14 -4 8 -8 14 2 8 6 14 -2 8 -6 14 2"/>' +
      '<path stroke="#a0703c" d="M10 102c14 -12 26 10 40 0s26 -12 40 0 26 10 40 -2 26 -8 40 2"/></g>' +
      '<g font-family="Caveat, cursive" font-size="20" fill="currentColor"><text x="190" y="32">blanc : « chhh » aigu</text><text x="190" y="70">rose : pluie</text><text x="190" y="106">brun : cascade, grave</text></g></svg>'
  };
  window.FV_DESSINS = { n: function (id) { return (POSES[id] || []).length; }, exo: exo, etape: etape, anim: anim, fixe: function (id) { return FIXES[id] || ''; }, ids: Object.keys(POSES) };
})();

;(function(){var E=[[">1 h avant<", ">1 h antes<"], [">7 à 9 h<", ">7 a 9 h<"], [">LE SOMMEIL<", ">EL SUEÑO<"], [">avant 15 h<", ">antes de las 15 h<"], [">blanc : « chhh » aigu<", ">blanco: «shhh» agudo<"], [">brun : cascade, grave<", ">marrón: cascada, grave<"], [">heures<", ">horas<"], [">lumière<", ">luz<"], [">mémoire<", ">memoria<"], [">même heure<", ">misma hora<"], [">range<", ">guarda<"], [">rose : pluie<", ">rosa: lluvia<"], [">sieste<", ">siesta<"], [">trie<", ">ordena<"], [">écrans<", ">pantallas<"]];var P=[[">1 h avant<", ">1 h before<"], [">7 à 9 h<", ">7 to 9 h<"], [">LE SOMMEIL<", ">SLEEP<"], [">avant 15 h<", ">before 3 pm<"], [">blanc : « chhh » aigu<", ">white: high \"shhh\"<"], [">brun : cascade, grave<", ">brown: waterfall, deep<"], [">heures<", ">hours<"], [">lumière<", ">light<"], [">mémoire<", ">memory<"], [">même heure<", ">same time<"], [">range<", ">files<"], [">rose : pluie<", ">pink: rain<"], [">sieste<", ">nap<"], [">trie<", ">sorts<"], [">écrans<", ">screens<"]];window.dsLang=function(svg){if(document.documentElement.lang==='fr'||typeof svg!=='string')return svg;var T=document.documentElement.lang==='es'?E:P;for(var i=0;i<T.length;i++)svg=svg.split(T[i][0]).join(T[i][1]);return svg;};})();
