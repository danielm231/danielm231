/* Interaktives Koordinatensystem (SVG).
 *
 * new MATHE.Board(hostElement, {
 *   xmin, xmax, ymin, ymax, snap (1 | 0.5), cell (px pro Einheit),
 *   mode: 'none' | 'vector' | 'points',   // vector: Pfeile ziehen, points: Punkte setzen
 *   readout: true,   // Rechnung "Spitze − Fuß" unter dem Feld zeigen
 *   legs: true,      // x-/y-Koordinate als gestrichelte Hilfslinien beim letzten Pfeil
 *   group: true,     // Pfeile mit gleichen Koordinaten gleich einfärben
 *   shapes: [...],   // vorgegebene Figuren (siehe render)
 *   hint: 'Text'
 * })
 *
 * shapes: {kind:'poly', pts:[[x,y]..], names:['A','B'], color, fill, dashed}
 *         {kind:'vec', from, to, color, name, dashed}
 *         {kind:'pt', at, name, color}
 *         {kind:'vline', x, color, name}
 *         {kind:'seg', from, to, color, dashed}
 */
(function () {
  const M = window.MATHE;
  const COLORS = { blue: '#2563eb', red: '#c0392b', green: '#16a34a', orange: '#e8710a', purple: '#9333ea', gray: '#6b7280', teal: '#0d9488', pink: '#db2777' };
  const CYCLE = ['blue', 'orange', 'purple', 'teal', 'pink', 'green'];
  const col = (c) => COLORS[c] || COLORS.blue;
  const snapTo = (v, s) => Math.round(Math.round(v / s) * s * 1e6) / 1e6;
  const eq = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
  const SUB = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
  const subs = (n) => String(n).split('').map((d) => SUB[+d]).join('');
  let uidCounter = 0;

  class Board {
    constructor(host, cfg) {
      this.cfg = Object.assign({
        xmin: -1, xmax: 9, ymin: -1, ymax: 7, snap: 1, cell: 34, mode: 'none',
        readout: false, legs: false, group: false, shapes: [], hint: '', maxPoints: 50,
      }, cfg || {});
      this.uid = 'bd' + (++uidCounter);
      this.shapes = this.cfg.shapes.slice();
      this.ghost = [];
      this.vectors = [];
      this.points = [];
      this.pending = null; this.downAt = null; this.hover = null;
      this.onChange = null;

      const interactive = this.cfg.mode !== 'none';
      host.innerHTML = `
        <div class="board">
          <svg class="${interactive ? 'draw' : ''}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Koordinatensystem"></svg>
          ${interactive ? `<div class="board-tools">
              <button class="btn ghost" data-a="undo" type="button">↶ Rückgängig</button>
              <button class="btn ghost" data-a="clear" type="button">Alles löschen</button>
              <span class="coord"></span></div>` : ''}
          ${this.cfg.hint ? `<p class="board-hint">${this.cfg.hint}</p>` : ''}
          ${this.cfg.readout ? '<div class="board-readout"></div>' : ''}
        </div>`;
      this.svg = host.querySelector('svg');
      this.coordEl = host.querySelector('.coord');
      this.roEl = host.querySelector('.board-readout');
      if (interactive) {
        host.querySelector('[data-a=undo]').onclick = () => this.undo();
        host.querySelector('[data-a=clear]').onclick = () => this.clear();
        const s = this.svg;
        s.addEventListener('pointerdown', (e) => this.down(e));
        s.addEventListener('pointermove', (e) => this.move(e));
        s.addEventListener('pointerup', (e) => this.up(e));
        s.addEventListener('pointerleave', () => { this.hover = null; if (this.coordEl) this.coordEl.textContent = ''; this.render(); });
        s.addEventListener('pointercancel', () => { this.downAt = null; this.render(); });
      }
      this.render();
    }

    /* ---------- Öffentliche API ---------- */
    getVectors() { return this.vectors.map((v) => ({ from: v.from.slice(), to: v.to.slice() })); }
    getPoints() { return this.points.map((p) => p.slice()); }
    setShapes(shapes) { this.shapes = shapes; this.render(); }
    setGhost(shapes) { this.ghost = shapes; this.render(); }
    undo() {
      if (this.pending) this.pending = null;
      else if (this.cfg.mode === 'points') this.points.pop();
      else this.vectors.pop();
      this.changed();
    }
    clear() { this.vectors = []; this.points = []; this.pending = null; this.ghost = []; this.changed(); }
    changed() { this.render(); if (this.onChange) this.onChange(); }

    /* ---------- Eingabe ---------- */
    pos(e) {
      const r = this.svg.getBoundingClientRect();
      const { W, H, pad, cell } = this.geo;
      const px = (e.clientX - r.left) * W / r.width;
      const py = (e.clientY - r.top) * H / r.height;
      const c = this.cfg;
      let x = c.xmin + (px - pad) / cell;
      let y = c.ymax - (py - pad) / cell;
      x = Math.min(c.xmax, Math.max(c.xmin, snapTo(x, c.snap)));
      y = Math.min(c.ymax, Math.max(c.ymin, snapTo(y, c.snap)));
      return [x, y];
    }
    down(e) {
      e.preventDefault();
      try { this.svg.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
      this.downAt = this.pos(e);
    }
    move(e) {
      const p = this.pos(e);
      this.hover = p;
      if (this.coordEl) this.coordEl.textContent = 'Zeiger: ' + M.pair(p[0], p[1]);
      this.render();
    }
    up(e) {
      const p = this.pos(e);
      const d = this.downAt; this.downAt = null;
      if (!d) return;
      if (this.cfg.mode === 'points') {
        const i = this.points.findIndex((q) => eq(q, p));
        if (i >= 0) this.points.splice(i, 1);
        else if (this.points.length < this.cfg.maxPoints) this.points.push(p);
        this.changed(); return;
      }
      const isDrag = !eq(d, p);
      if (this.pending && !isDrag) {
        if (!eq(this.pending, p)) this.vectors.push({ from: this.pending, to: p });
        this.pending = null;
      } else if (isDrag) {
        this.pending = null;
        this.vectors.push({ from: d, to: p });
      } else {
        this.pending = d;
      }
      this.changed();
    }

    /* ---------- Zeichnen ---------- */
    render() {
      const c = this.cfg, pad = 28, cell = c.cell;
      const W = (c.xmax - c.xmin) * cell + 2 * pad, H = (c.ymax - c.ymin) * cell + 2 * pad;
      const X = (x) => pad + (x - c.xmin) * cell, Y = (y) => pad + (c.ymax - y) * cell;
      this.geo = { W, H, pad, cell, X, Y };
      this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      this.svg.style.maxWidth = W + 'px';

      let s = '<defs>';
      for (const [name, hex] of Object.entries(COLORS)) {
        s += `<marker id="${this.uid}-${name}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,1.2 L10,5 L0,8.8 z" fill="${hex}"/></marker>`;
      }
      s += `<marker id="${this.uid}-axis" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,1 L10,5 L0,9 z" fill="#334155"/></marker></defs>`;

      // Gitter
      for (let x = Math.ceil(c.xmin); x <= c.xmax; x++) s += `<line class="g" x1="${X(x)}" y1="${Y(c.ymin)}" x2="${X(x)}" y2="${Y(c.ymax)}"/>`;
      for (let y = Math.ceil(c.ymin); y <= c.ymax; y++) s += `<line class="g" x1="${X(c.xmin)}" y1="${Y(y)}" x2="${X(c.xmax)}" y2="${Y(y)}"/>`;
      // Achsen
      const ax = Math.min(c.xmax, Math.max(c.xmin, 0)), ay = Math.min(c.ymax, Math.max(c.ymin, 0));
      s += `<line class="axis" x1="${X(c.xmin)}" y1="${Y(ay)}" x2="${X(c.xmax) + 14}" y2="${Y(ay)}" marker-end="url(#${this.uid}-axis)"/>`;
      s += `<line class="axis" x1="${X(ax)}" y1="${Y(c.ymin)}" x2="${X(ax)}" y2="${Y(c.ymax) - 14}" marker-end="url(#${this.uid}-axis)"/>`;
      s += `<text x="${X(c.xmax) + 14}" y="${Y(ay) + 16}" text-anchor="end" style="font-style:italic">x</text>`;
      s += `<text x="${X(ax) + 10}" y="${Y(c.ymax) - 12}">y</text>`;
      const lx = Math.max(1, Math.ceil((c.xmax - c.xmin) / 16)), ly = Math.max(1, Math.ceil((c.ymax - c.ymin) / 14));
      for (let x = Math.ceil(c.xmin); x <= c.xmax; x++) {
        if (x === 0 || x % lx) continue;
        s += `<line class="axis" x1="${X(x)}" y1="${Y(ay) - 3}" x2="${X(x)}" y2="${Y(ay) + 3}"/><text x="${X(x)}" y="${Y(ay) + 17}" text-anchor="middle">${x < 0 ? '−' + -x : x}</text>`;
      }
      for (let y = Math.ceil(c.ymin); y <= c.ymax; y++) {
        if (y === 0 || y % ly) continue;
        s += `<line class="axis" x1="${X(ax) - 3}" y1="${Y(y)}" x2="${X(ax) + 3}" y2="${Y(y)}"/><text x="${X(ax) - 8}" y="${Y(y) + 4}" text-anchor="end">${y < 0 ? '−' + -y : y}</text>`;
      }
      s += `<text x="${X(ax) - 8}" y="${Y(ay) + 16}" text-anchor="end">0</text>`;

      const draw = (sh) => { s += this.shapeSvg(sh, X, Y); };
      this.shapes.forEach(draw);
      this.ghost.forEach(draw);

      // Eigene Pfeile
      const keyColor = {};
      this.vectors.forEach((v, i) => {
        const key = M.fmt(v.to[0] - v.from[0]) + '|' + M.fmt(v.to[1] - v.from[1]);
        let color;
        if (c.group) { if (!(key in keyColor)) keyColor[key] = CYCLE[Object.keys(keyColor).length % CYCLE.length]; color = keyColor[key]; }
        else color = CYCLE[i % CYCLE.length];
        v.color = color;
        draw({ kind: 'vec', from: v.from, to: v.to, color, name: c.readout ? 'v' + subs(i + 1) : '', foot: true });
      });
      // Hilfslinien beim letzten Pfeil
      if (c.legs && this.vectors.length) {
        const v = this.vectors[this.vectors.length - 1];
        const dx = v.to[0] - v.from[0], dy = v.to[1] - v.from[1];
        if (dx) {
          s += `<line x1="${X(v.from[0])}" y1="${Y(v.from[1])}" x2="${X(v.to[0])}" y2="${Y(v.from[1])}" stroke="${COLORS.blue}" stroke-width="2" stroke-dasharray="5 4"/>`;
          s += `<text class="lbl" fill="${COLORS.blue}" x="${(X(v.from[0]) + X(v.to[0])) / 2}" y="${Y(v.from[1]) + (dy > 0 ? 17 : -8)}" text-anchor="middle" style="fill:${COLORS.blue}">${M.fmt(dx)}</text>`;
        }
        if (dy) {
          s += `<line x1="${X(v.to[0])}" y1="${Y(v.from[1])}" x2="${X(v.to[0])}" y2="${Y(v.to[1])}" stroke="${COLORS.green}" stroke-width="2" stroke-dasharray="5 4"/>`;
          s += `<text class="lbl" x="${X(v.to[0]) + (dx >= 0 ? 8 : -8)}" y="${(Y(v.from[1]) + Y(v.to[1])) / 2 + 5}" text-anchor="${dx >= 0 ? 'start' : 'end'}" style="fill:${COLORS.green}">${M.fmt(dy)}</text>`;
        }
      }
      // Eigene Punkte
      this.points.forEach((p, i) => draw({ kind: 'pt', at: p, name: c.readout ? M.pair(p[0], p[1]) : 'P' + subs(i + 1), color: 'blue' }));

      // Vorschau
      const start = this.downAt || this.pending;
      if (start && this.cfg.mode === 'vector') {
        s += `<circle cx="${X(start[0])}" cy="${Y(start[1])}" r="6" fill="none" stroke="${COLORS.red}" stroke-width="2"/>`;
        if (this.hover && !eq(start, this.hover)) s += `<line x1="${X(start[0])}" y1="${Y(start[1])}" x2="${X(this.hover[0])}" y2="${Y(this.hover[1])}" stroke="${COLORS.red}" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#${this.uid}-red)"/>`;
      } else if (this.hover) {
        s += `<circle cx="${X(this.hover[0])}" cy="${Y(this.hover[1])}" r="5" fill="none" stroke="#94a3b8" stroke-width="1.5"/>`;
      }
      this.svg.innerHTML = s;
      this.updateReadout();
    }

    shapeSvg(sh, X, Y) {
      const color = col(sh.color), da = sh.dashed ? ' stroke-dasharray="6 4"' : '';
      let s = '';
      switch (sh.kind) {
        case 'poly': {
          const pts = sh.pts.map((p) => X(p[0]) + ',' + Y(p[1])).join(' ');
          s += `<polygon points="${pts}" fill="${color}" fill-opacity="${sh.fill == null ? 0.12 : sh.fill}" stroke="${color}" stroke-width="2.2" stroke-linejoin="round"${da}/>`;
          const cx = sh.pts.reduce((a, p) => a + X(p[0]), 0) / sh.pts.length, cy = sh.pts.reduce((a, p) => a + Y(p[1]), 0) / sh.pts.length;
          sh.pts.forEach((p, i) => {
            s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3.2" fill="${color}"/>`;
            if (sh.names && sh.names[i]) {
              let dx = X(p[0]) - cx, dy = Y(p[1]) - cy; const l = Math.hypot(dx, dy) || 1;
              s += `<text class="lbl" x="${X(p[0]) + dx / l * 14}" y="${Y(p[1]) + dy / l * 14 + 5}" text-anchor="middle" style="fill:${color}">${sh.names[i]}</text>`;
            }
          });
          break;
        }
        case 'vec': {
          const x1 = X(sh.from[0]), y1 = Y(sh.from[1]), x2 = X(sh.to[0]), y2 = Y(sh.to[1]);
          s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2.6"${da} marker-end="url(#${this.uid}-${COLORS[sh.color] ? sh.color : 'blue'})"/>`;
          if (sh.foot) s += `<circle cx="${x1}" cy="${y1}" r="3.5" fill="${color}"/>`;
          if (sh.name) {
            const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, l = Math.hypot(x2 - x1, y2 - y1) || 1;
            const lx = mx + (y2 - y1) / l * 14, ly = my - (x2 - x1) / l * 14 + 5;
            s += `<text class="lbl" x="${lx}" y="${ly}" text-anchor="middle" style="fill:${color}">${sh.name}</text><text x="${lx}" y="${ly - 11}" text-anchor="middle" style="fill:${color};font-size:10px">→</text>`;
          }
          break;
        }
        case 'pt':
          s += `<circle cx="${X(sh.at[0])}" cy="${Y(sh.at[1])}" r="5" fill="${color}"/>`;
          if (sh.name) s += `<text class="lbl" x="${X(sh.at[0]) + 9}" y="${Y(sh.at[1]) - 8}" style="fill:${color}">${sh.name}</text>`;
          break;
        case 'vline':
          s += `<line x1="${X(sh.x)}" y1="${Y(this.cfg.ymin)}" x2="${X(sh.x)}" y2="${Y(this.cfg.ymax)}" stroke="${color}" stroke-width="2.4" stroke-dasharray="8 5"/>`;
          if (sh.name) s += `<text class="lbl" x="${X(sh.x) + 6}" y="${Y(this.cfg.ymin) - 8}" style="fill:${color}">${sh.name}</text>`;
          break;
        case 'seg':
          s += `<line x1="${X(sh.from[0])}" y1="${Y(sh.from[1])}" x2="${X(sh.to[0])}" y2="${Y(sh.to[1])}" stroke="${color}" stroke-width="2.2"${da}/>`;
          break;
      }
      return s;
    }

    updateReadout() {
      if (!this.roEl) return;
      const v = this.vectors, p = this.points;
      if (this.cfg.mode === 'points') {
        this.roEl.innerHTML = p.length ? `<div class="ro">Gesetzte Punkte: ${p.map((q) => M.pair(q[0], q[1])).join(' &nbsp; ')}</div>` : '';
        return;
      }
      this.roEl.innerHTML = v.map((a, i) => {
        const dx = a.to[0] - a.from[0], dy = a.to[1] - a.from[1];
        return `<div class="ro"><span class="dot" style="background:${col(a.color)}"></span><b>v${subs(i + 1)}</b>: Fuß ${M.pair(a.from[0], a.from[1])}, Spitze ${M.pair(a.to[0], a.to[1])} &nbsp;→&nbsp; „Spitze − Fuß“ = ${M.vec(M.sub(a.to[0], a.from[0]), M.sub(a.to[1], a.from[1]))} = ${M.vec(dx, dy)}</div>`;
      }).join('');
    }
  }

  M.Board = Board;
})();
