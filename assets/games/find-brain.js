/* A small, real text search. It cuts the files, adds labels, gives each piece points for shared words (rare words count more) and hands the best pieces to the reader. */
window.FIND = function (set, cut, label, k) {
  var STOP = ' a an the of to in on at is are be do does i my we you it its they them for and or not can may must with from how what when which who much many into this that ', P = [], df = {};
  function words(s) { return (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter(function (w) { return STOP.indexOf(' ' + w + ' ') < 0; }).map(function (w) { return w.length > 3 ? w.replace(/(ies|es|s|ed|ing)$/, '') : w; }); }
  set.files.forEach(function (f) { f.pages.forEach(function (pg, pn) {
    var L = cut === 'page' ? [[].concat.apply([], pg)] : cut === 'para' ? pg : [].concat.apply([], pg).map(function (s) { return [s]; });
    L.forEach(function (S) { var t = S.map(function (s) { return s[0]; }).join(' '), tag = label === 'none' ? '' : label === 'topic' ? f.topic : f.topic + ' ' + f.year; P.push({ f: f, page: pn + 1, text: t, facts: S.filter(function (s) { return s[1]; }).map(function (s) { return s[1]; }), w: words(tag + ' ' + t), n: t.split(/\s+/).length }); });
  }); });
  P.forEach(function (p) { p.w.filter(function (w, i) { return p.w.indexOf(w) === i; }).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
  return set.qs.map(function (q) {
    var Q = words(q.q), R = P.map(function (p, i) { var s = 0; Q.forEach(function (w) { var c = p.w.filter(function (x) { return x === w; }).length; if (c) s += Math.log(1 + P.length / df[w]) * (c / (c + .6 + .6 * p.w.length / 25)); }); return [s, i, p]; }).filter(function (r) { return r[0] > 0; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).slice(0, k).map(function (r) { return r[2]; });
    var got = q.need.map(function (n) { for (var i = 0; i < R.length; i++) for (var j = 0; j < R[i].facts.length; j++) if (R[i].facts[j][0] === n) return { a: R[i].facts[j][1], old: !!R[i].facts[j][2], p: R[i] }; return null; });
    return { q: q, pieces: R, got: got, ok: got.every(function (x) { return x && !x.old; }), old: got.some(function (x) { return x && x.old; }), n: R.reduce(function (a, p) { return a + p.n; }, 0) };
  });
};
