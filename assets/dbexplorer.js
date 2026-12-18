/* Interactive database diagrams (SVG, no libraries). Simplified from two real University of Sindh systems. */
(function () {
  var root = document.getElementById('dbx'); if (!root) return;
  var NS = 'http://www.w3.org/2000/svg';
  function T(id, x, y, w, cols) { return { id: id, x: x, y: y, w: w, cols: cols || [] }; }
  var SYS = {
    exam: {
      w: 1100, h: 700,
      note: 'Exam and marksheet database. 19 tables, simplified. Tables shown without columns are listed by name only.',
      tables: [
        T('faculty', 10, 10, 140, ['FAC_ID|PK|int', 'FAC_NAME|varchar(50)', 'REMARKS|varchar(50)']),
        T('department', 175, 10, 160, ['DEPT_ID|PK|int', 'FAC_ID|FK|int', 'DEPT_NAME|varchar(50)', 'CODE|varchar(5)', 'REMARKS|varchar(50)']),
        T('program', 365, 10, 185, ['PROG_ID|PK|int', 'DEPT_ID|FK|int', 'PROGRAM_TITLE|varchar(50)', 'DEGREE_TITLE|varchar(50)', 'SUBJECT|varchar(50)', 'SEM_DURATION|int', 'SEM_PER_PART|int']),
        T('batch', 585, 10, 150, ['BATCH_ID|PK|int', 'PROG_ID|FK|int', 'DEPT_ID|FK|int', 'YEAR|varchar(10)', 'SHIFT|varchar(1)', 'GROUP_DESC|varchar(4)']),
        T('part', 775, 10, 130, ['PART|int', 'BATCH_ID|FK|int', 'YEAR|date', 'REMARKS|varchar(50)']),
        T('studentpart', 940, 120, 130),
        T('student_registration', 585, 250, 175, ['BATCH_ID|FK|int', 'NAME|varchar(70)', 'FNAME|varchar(70)', 'SURNAME|varchar(70)', 'GENDER|varchar(5)', 'CELL|varchar(15)', 'PHONE|varchar(200)']),
        T('scheme', 365, 250, 150, ['SCHEME_ID|PK|int', 'DEPT_ID|FK|int', 'PROG_ID|FK|int', 'YEAR|varchar(10)']),
        T('scheme_part', 365, 400, 140), T('conc_area', 175, 330, 120), T('ac_scheme_detail', 20, 450, 150),
        T('scheme_semister', 365, 500, 150), T('scheme_detail', 365, 610, 140),
        T('seatlist', 785, 290, 120), T('seat_list_detail', 940, 290, 135),
        T('ledger_list_detail', 940, 410, 145), T('ledger_semister', 940, 520, 140),
        T('ledger', 600, 450, 110), T('ledger_details', 600, 610, 130)
      ],
      edges: [['faculty', 'department'], ['department', 'program'], ['program', 'batch'], ['batch', 'part'], ['batch', 'student_registration'], ['part', 'studentpart'], ['studentpart', 'student_registration'], ['program', 'scheme'], ['scheme', 'scheme_part'], ['scheme_part', 'scheme_semister'], ['scheme_semister', 'scheme_detail'], ['scheme', 'ledger'], ['scheme_part', 'ledger'], ['part', 'seatlist'], ['seatlist', 'ledger'], ['seatlist', 'seat_list_detail'], ['studentpart', 'seat_list_detail'], ['seat_list_detail', 'ledger_list_detail'], ['ledger_list_detail', 'ledger_semister'], ['ledger', 'ledger_details'], ['ledger_semister', 'ledger_details'], ['scheme_detail', 'ledger_details'], ['conc_area', 'ac_scheme_detail'], ['conc_area', 'scheme_part'], ['ac_scheme_detail', 'ledger_details']].map(function (e) { return { a: e[0], b: e[1], la: '1', lb: 'n' }; }),
      hint: { faculty: 'A faculty has many departments.', department: 'A department runs many programs.', program: 'A program has many batches and many schemes.', batch: 'A batch is one year of students in a program. It has many parts and many registered students.', part: 'A part is one stage of a program (for example Part I).', scheme_part: 'A link table: it connects a scheme to its parts.', ledger: 'The results ledger: every result is a row you can trace.', studentpart: 'A link table: which student is in which part.' }
    },
    admission: {
      w: 1000, h: 720,
      note: 'Admission database. UML class model, simplified. Cardinalities are shown only where the paper gives them.',
      tables: [
        T('Domicile', 10, 10, 190, ['province|String', 'district|String', 'isRural|boolean', 'jr|Jurisdiction']),
        T('Credential', 250, 10, 190, ['type|String', 'percentage|double', 'year|Date', 'issuer|String', 'group|String']),
        T('StudyProgram', 740, 10, 220, ['name|String', 'discipline|String', 'semesters|int', 'duration|int', 'session|int', 'quotaType|String']),
        T('CandProfile', 10, 210, 220, ['CID', 'gender|char', 'domicile|Domicile', 'matricMarks', 'interMarks', 'group|String', 'choices[]|StudyProg', 'cats[]|Category']),
        T('Candidate', 300, 250, 190, ['CID|int', 'session|int', 'gender|char', 'comPerNum|double']),
        T('Category', 560, 300, 150, ['name|String']),
        T('SeatAllocation', 740, 290, 220, ['session|int', 'noOfSeats', 'district|String']),
        T('Student', 80, 500, 190, ['catSelected|Category']),
        T('Jurisdiction', 760, 490, 160, ['name|String']),
        T('SelectionList', 340, 520, 170, ['session|int']),
        T('AdmissionManager', 560, 610, 220, ['generateList()', 'doSelection()'])
      ],
      edges: [{ a: 'Domicile', b: 'Candidate', la: '', lb: '' }, { a: 'Credential', b: 'Candidate', la: '2', lb: '' }, { a: 'StudyProgram', b: 'Candidate', la: '1..15', lb: '' }, { a: 'Candidate', b: 'Category', la: '', lb: '1..n' }, { a: 'Category', b: 'SeatAllocation', la: '', lb: '1..n' }, { a: 'StudyProgram', b: 'SeatAllocation', la: '', lb: '' }, { a: 'SeatAllocation', b: 'Jurisdiction', la: '', lb: '1..n' }, { a: 'CandProfile', b: 'Candidate', la: '', lb: '' }, { a: 'CandProfile', b: 'Student', la: '', lb: '' }, { a: 'Student', b: 'SelectionList', la: '', lb: '' }, { a: 'SelectionList', b: 'AdmissionManager', la: '', lb: '' }, { a: 'AdmissionManager', b: 'SeatAllocation', la: '', lb: '' }],
      hint: { Candidate: 'The applicant. Linked to credentials, a domicile, up to 15 chosen programs and categories.', SeatAllocation: 'Seats per program, district and category. The merit list fills these seats.', AdmissionManager: 'Runs the algorithms: generateList() ranks candidates, doSelection() fills seats by quota.', Jurisdiction: 'Lookup table for district rules. Rules live in data, not code.' }
    }
  };
  if (window.DBX_BAG) SYS.bag = window.DBX_BAG;
  var cur = 'exam', svg, panel, drag = null;
  var tabs = root.querySelectorAll('[data-sys]'); panel = root.querySelector('.dbx-panel');
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function H(t) { return 30 + Math.max(t.cols.length, 0) * 18 + (t.cols.length ? 6 : 0); }
  function colTxt(c) { var p = c.split('|'); return { n: p[0], k: p[1] === 'PK' || p[1] === 'FK' ? p[1] : '', t: p[1] === 'PK' || p[1] === 'FK' ? p[2] : p[1] }; }
  function byId(s, id) { return s.tables.filter(function (t) { return t.id === id; })[0]; }
  function anchor(a, b) { var ax = a.x + a.w / 2, ay = a.y + H(a) / 2, bx = b.x + b.w / 2, by = b.y + H(b) / 2, dx = bx - ax, dy = by - ay;
    function pt(t, cx, cy, ux, uy) { var hw = t.w / 2, hh = H(t) / 2, s = Math.min(hw / Math.abs(ux || 1e-9), hh / Math.abs(uy || 1e-9)); return [cx + ux * s, cy + uy * s]; }
    return [pt(a, ax, ay, dx, dy), pt(b, bx, by, -dx, -dy)]; }
  function draw() {
    var s = SYS[cur]; root.querySelector('.dbx-note').textContent = s.note;
    var host = root.querySelector('.dbx-stage'); host.innerHTML = '';
    svg = el('svg', { viewBox: '0 0 ' + s.w + ' ' + s.h, class: 'dbx-svg', role: 'img', 'aria-label': cur + ' database diagram' }); host.appendChild(svg);
    var eg = el('g', {}, svg), tg = el('g', {}, svg); s._edges = [];
    s.edges.forEach(function (e) { var l = el('line', { class: 'dbx-e', stroke: '#1D1F1E', 'stroke-width': 1.4 }, eg), a = el('text', { class: 'dbx-l' }, eg), b = el('text', { class: 'dbx-l' }, eg); a.textContent = e.la; b.textContent = e.lb; s._edges.push({ e: e, l: l, a: a, b: b }); });
    s.tables.forEach(function (t) {
      var g = el('g', { class: 'dbx-t', tabindex: 0, 'data-id': t.id }, tg); t._g = g; var h = H(t);
      el('rect', { width: t.w, height: h, rx: 6, class: 'dbx-box' }, g); el('rect', { width: t.w, height: 26, rx: 6, class: 'dbx-head' }, g);
      var tt = el('text', { x: 8, y: 18, class: 'dbx-name' }, g); tt.textContent = t.id;
      t.cols.forEach(function (c, i) { var p = colTxt(c), y = 44 + i * 18; if (p.k) { var kk = el('text', { x: 8, y: y, class: 'dbx-key' + (p.k === 'FK' ? ' fk' : '') }, g); kk.textContent = p.k; }
        var n = el('text', { x: p.k ? 30 : 8, y: y, class: 'dbx-col' }, g); n.textContent = p.n; if (p.t) { var ty = el('text', { x: t.w - 6, y: y, class: 'dbx-type', 'text-anchor': 'end' }, g); ty.textContent = p.t; } });
      g.addEventListener('pointerdown', function (ev) { var pt = toSvg(ev); drag = { t: t, dx: pt.x - t.x, dy: pt.y - t.y }; g.setPointerCapture(ev.pointerId); select(t.id); ev.preventDefault(); });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') select(t.id); });
    });
    svg.addEventListener('pointermove', function (ev) { if (!drag) return; var pt = toSvg(ev); drag.t.x = Math.max(0, Math.min(s.w - drag.t.w, pt.x - drag.dx)); drag.t.y = Math.max(0, Math.min(s.h - 40, pt.y - drag.dy)); place(); });
    svg.addEventListener('pointerup', function () { drag = null; });
    place(); panel.innerHTML = '<b>Click a table</b> to see its columns and links. <b>Drag</b> tables to rearrange.';
  }
  function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
  function place() { var s = SYS[cur];
    s.tables.forEach(function (t) { t._g.setAttribute('transform', 'translate(' + t.x + ',' + t.y + ')'); });
    s._edges.forEach(function (o) { var A = byId(s, o.e.a), B = byId(s, o.e.b), p = anchor(A, B);
      o.l.setAttribute('x1', p[0][0]); o.l.setAttribute('y1', p[0][1]); o.l.setAttribute('x2', p[1][0]); o.l.setAttribute('y2', p[1][1]);
      function lab(tx, q, r) { tx.setAttribute('x', q[0] + (r[0] - q[0]) * 0.1 + 4); tx.setAttribute('y', q[1] + (r[1] - q[1]) * 0.1 - 4); }
      lab(o.a, p[0], p[1]); lab(o.b, p[1], p[0]); }); }
  function select(id) { var s = SYS[cur], t = byId(s, id);
    s.tables.forEach(function (x) { x._g.classList.toggle('sel', x.id === id); });
    var linked = {}; s._edges.forEach(function (o) { var on = o.e.a === id || o.e.b === id; o.l.classList.toggle('on', on); if (on) linked[o.e.a === id ? o.e.b : o.e.a] = 1; });
    s.tables.forEach(function (x) { x._g.classList.toggle('rel', !!linked[x.id]); });
    var h = '<b>' + id + '</b>'; if (s.hint[id]) h += ' <span>' + s.hint[id] + '</span>';
    h += '<ul>' + (t.cols.length ? t.cols.map(function (c) { var p = colTxt(c); return '<li>' + (p.k ? '<i>' + p.k + '</i> ' : '') + p.n + (p.t ? ' <small>' + p.t + '</small>' : '') + '</li>'; }).join('') : '<li><small>Columns not shown in this simplified view.</small></li>') + '</ul>';
    if (t.rows && t.rows.length) { h += '<div class="dbx-rows"><table><tr>' + t.head.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr>' + t.rows.map(function (r) { return '<tr>' + r.map(function (v) { return '<td>' + (v === null ? '<i>null</i>' : String(v).replace(/</g, '&lt;')) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>'; }
    var ks = Object.keys(linked); h += '<p><small>Linked to: ' + (ks.length ? ks.join(', ') : 'none') + '</small></p>'; panel.innerHTML = h; }
  function download(name, text, type) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  root.querySelector('[data-act=svg]').addEventListener('click', function () { var c = svg.cloneNode(true); c.setAttribute('xmlns', NS);
    var st = document.createElementNS(NS, 'style'); st.textContent = '.dbx-box{fill:#FBF8F0;stroke:#1D1F1E;stroke-width:1.5}.dbx-head{fill:#1D1F1E}.dbx-name{fill:#F3EDDD;font:700 13px sans-serif}.dbx-col{fill:#1D1F1E;font:12px sans-serif}.dbx-type{fill:#5b5750;font:11px sans-serif}.dbx-key{fill:#C8372B;font:700 10px sans-serif}.dbx-l{font:700 12px sans-serif;fill:#A82C22}.dbx-e{stroke:#1D1F1E}'; c.insertBefore(st, c.firstChild);
    var bg = document.createElementNS(NS, 'rect'); bg.setAttribute('width', '100%'); bg.setAttribute('height', '100%'); bg.setAttribute('fill', '#fff'); c.insertBefore(bg, c.firstChild);
    download(cur + '-database.svg', new XMLSerializer().serializeToString(c), 'image/svg+xml'); });
  root.querySelector('[data-act=mermaid]').addEventListener('click', function () { var s = SYS[cur], o = 'erDiagram\n';
    s.edges.forEach(function (e) { o += '  ' + e.a + ' ||--o{ ' + e.b + ' : links\n'; });
    s.tables.forEach(function (t) { if (!t.cols.length) return; o += '  ' + t.id + ' {\n'; t.cols.forEach(function (c) { var p = colTxt(c), ty = (p.t || 'string').replace(/\(.*\)|\[\]/g, '').replace(/\s/g, ''); o += '    ' + (ty || 'string') + ' ' + p.n.replace(/\W/g, '_').replace(/_+$/, '') + (p.k ? ' ' + p.k : '') + '\n'; }); o += '  }\n'; });
    var b = root.querySelector('[data-act=mermaid]'); function ok() { b.textContent = 'Copied. Paste into mermaid.live'; setTimeout(function () { b.textContent = 'Copy Mermaid code'; }, 2500); }
    if (navigator.clipboard) navigator.clipboard.writeText(o).then(ok, function () { download(cur + '-er.mmd', o, 'text/plain'); }); else download(cur + '-er.mmd', o, 'text/plain'); });
  [].forEach.call(tabs, function (b) { b.addEventListener('click', function () { cur = b.dataset.sys; [].forEach.call(tabs, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); draw(); }); });
  draw();
})();
