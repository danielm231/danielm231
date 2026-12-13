/* Interaktive Lern-Widgets. In einer Lektion einbinden mit
 *   { t: 'widget', name: 'shift', title: 'Ausprobieren', cfg: {...} }
 * Eigene Widgets: MATHE.registerWidget('name', (host, cfg) => { ... })
 */
(function () {
  const M = window.MATHE;
  const B = () => M.Board;

  /** Stepper-Element ( − 3 + ) */
  function stepper(label, min, max, val, onChange) {
    const el = document.createElement('label');
    el.className = 'step';
    el.innerHTML = `${label} <button type="button" aria-label="weniger">−</button><output></output><button type="button" aria-label="mehr">+</button>`;
    const out = el.querySelector('output'), [minus, plus] = el.querySelectorAll('button');
    const api = { el, value: val };
    const set = (v) => { api.value = Math.min(max, Math.max(min, v)); out.textContent = M.fmt(api.value); onChange(api.value); };
    minus.onclick = () => set(api.value - 1);
    plus.onclick = () => set(api.value + 1);
    out.textContent = M.fmt(val);
    return api;
  }

  /* ---------- Freies Koordinatensystem zum Pfeile-Zeichnen ---------- */
  M.registerWidget('board', (host, cfg) => {
    const b = new (B())(host, Object.assign({
      xmin: -2, xmax: 9, ymin: -2, ymax: 7, cell: 36, mode: 'vector', readout: true, legs: true,
      hint: 'Ziehe mit Maus oder Finger von Fuß zu Spitze (oder tippe erst den Fuß, dann die Spitze). Die Koordinaten siehst du unter dem Feld.',
    }, cfg));
    return b;
  });

  /* ---------- Repräsentanten: gleiche Koordinaten = gleiche Farbe ---------- */
  M.registerWidget('repr', (host, cfg) => {
    const v = cfg.v || [3, 2];
    new (B())(host, {
      xmin: -2, xmax: 10, ymin: -3, ymax: 8, cell: 32, mode: 'vector', readout: true, group: true,
      hint: `Zeichne mehrere Pfeile mit den Koordinaten (${M.fmt(v[0])}|${M.fmt(v[1])}) an verschiedenen Stellen – oder auch andere Pfeile. Pfeile mit gleichen Koordinaten haben die gleiche Farbe: Sie sind <b>Repräsentanten</b> desselben Vektors.`,
    });
  });

  /* ---------- Parallelverschiebung eines Dreiecks ---------- */
  M.registerWidget('shift', (host, cfg) => {
    const tri = cfg.tri || [[1, 1], [4, 1], [2, 3]];
    host.innerHTML = '<div class="controls"></div><div class="bh"></div><div class="readout-box"></div>';
    const ctr = host.querySelector('.controls'), box = host.querySelector('.readout-box');
    const board = new (B())(host.querySelector('.bh'), { xmin: -3, xmax: 12, ymin: -4, ymax: 8, cell: 30 });
    let vx = cfg.v ? cfg.v[0] : 4, vy = cfg.v ? cfg.v[1] : 2;
    const update = () => {
      const img = tri.map((p) => [p[0] + vx, p[1] + vy]);
      const sh = [
        { kind: 'poly', pts: tri, names: ['A', 'B', 'C'], color: 'gray' },
        { kind: 'poly', pts: img, names: ['A′', 'B′', 'C′'], color: 'blue' },
      ];
      if (vx || vy) tri.forEach((p, i) => sh.push({ kind: 'vec', from: p, to: img[i], color: 'orange' }));
      board.setShapes(sh);
      const len = Math.hypot(vx, vy);
      box.innerHTML = `Verschiebungsvektor ${M.vec(vx, vy)} &nbsp; Länge |v| = √(${M.fmt(vx)}² + ${M.fmt(vy)}²) ≈ ${M.fmt(Math.round(len * 100) / 100)}<br>
        A′ = A + v = ${M.pair(tri[0][0], tri[0][1])} + ${M.vec(vx, vy)} = ${M.pair(img[0][0], img[0][1])}`;
    };
    const sx = stepper('nach rechts (+) / links (−):', -8, 8, vx, (v) => { vx = v; update(); });
    const sy = stepper('nach oben (+) / unten (−):', -6, 6, vy, (v) => { vy = v; update(); });
    ctr.append(sx.el, sy.el);
    update();
  });

  /* ---------- Doppelachsenspiegelung an zwei parallelen Geraden ---------- */
  M.registerWidget('doubleReflect', (host) => {
    const tri = [[2, 1], [4, 6], [1, 4]];
    host.innerHTML = '<div class="controls"></div><div class="bh"></div><div class="readout-box"></div>';
    const ctr = host.querySelector('.controls'), box = host.querySelector('.readout-box');
    const board = new (B())(host.querySelector('.bh'), { xmin: -1, xmax: 17, ymin: -1, ymax: 8, cell: 26 });
    let a = 5, d = 3;
    const update = () => {
      const b = a + d;
      const t1 = tri.map((p) => [2 * a - p[0], p[1]]);
      const t2 = t1.map((p) => [2 * b - p[0], p[1]]);
      const sh = [
        { kind: 'vline', x: a, color: 'teal', name: 's₁' },
        { kind: 'vline', x: b, color: 'teal', name: 's₂' },
        { kind: 'poly', pts: tri, names: ['A', 'B', 'C'], color: 'gray' },
        { kind: 'poly', pts: t1, names: ['A′', 'B′', 'C′'], color: 'blue' },
        { kind: 'poly', pts: t2, names: ['A″', 'B″', 'C″'], color: 'green' },
      ];
      tri.forEach((p, i) => sh.push({ kind: 'vec', from: p, to: t2[i], color: 'orange' }));
      board.setShapes(sh);
      box.innerHTML = `Abstand der Achsen: d = ${b} − ${a} = <b>${d}</b><br>
        Länge des Verschiebungspfeils: |v| = 2 · d = 2 · ${d} = <b>${2 * d}</b> &nbsp; → &nbsp; v = ${M.vec(2 * d, 0)}`;
    };
    const sa = stepper('Achse s₁ bei x =', 3, 8, a, (v) => { a = v; update(); });
    const sd = stepper('Abstand d =', 1, 4, d, (v) => { d = v; update(); });
    ctr.append(sa.el, sd.el);
    update();
    host.insertAdjacentHTML('beforeend', '<p class="widget-note">Grau: Urbild ABC · Blau: erste Spiegelung an s₁ · Grün: zweite Spiegelung an s₂ · Orange: Verschiebungspfeile.</p>');
  });

  /* ---------- Zehnerpotenzen-Schieberegler ---------- */
  M.registerWidget('powers', (host) => {
    host.innerHTML = `<input type="range" min="-8" max="9" value="3" aria-label="Exponent n">
      <div class="readout-box calc mono"></div>`;
    const r = host.querySelector('input'), out = host.querySelector('.readout-box');
    const upd = () => {
      const n = +r.value;
      let html = `<div class="big"><b>10<sup>${n < 0 ? '−' + -n : n}</sup></b> = `;
      if (n > 1) html += `${Array(n).fill('10').join(' · ')} = 1<span class="hz">${'0'.repeat(n)}</span>`;
      else if (n === 1) html += '10';
      else if (n === 0) html += '1';
      else {
        const k = -n;
        html += `(10/1)<sup>−${k}</sup> = (1/10)<sup>${k}</sup> = 1/1${'0'.repeat(k)} = 0,<span class="hp">${'0'.repeat(k - 1)}1</span>`;
      }
      html += '</div><p class="widget-note" style="margin-top:8px">';
      if (n > 0) html += `Der Exponent ${n} sagt: Hinter der 1 stehen <b>${n} Nullen</b>.`;
      else if (n === 0) html += 'Jede Zahl (außer 0) hoch 0 ergibt 1.';
      else html += `Der Exponent −${-n} sagt: Die 1 steht an der <b>${-n}. Nachkommastelle</b>.`;
      out.innerHTML = html + '</p>';
    };
    r.oninput = upd; upd();
  });

  /* ---------- Zahl → a · 10^n ---------- */
  M.registerWidget('sci', (host) => {
    host.innerHTML = `<div class="controls"><label class="step">Zahl:
      <input type="text" value="43000" style="width:11em;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:8px;font:inherit" autocomplete="off" spellcheck="false"></label></div>
      <div class="readout-box calc"></div>`;
    const inp = host.querySelector('input'), out = host.querySelector('.readout-box');
    const upd = () => {
      const x = M.parse(inp.value);
      if (!isFinite(x) || x === 0) { out.innerHTML = 'Gib eine Zahl ein, z. B. 0,00052 oder 7 500 000.'; return; }
      const [m, e] = Math.abs(x).toExponential(10).split('e');
      const mant = parseFloat(m), n = parseInt(e, 10);
      const a = (x < 0 ? -1 : 1) * mant;
      out.innerHTML = `<div class="big">${M.fmt(x, { group: true })} = <b>${M.fmt(a)} · 10<sup>${n < 0 ? '−' + -n : n}</sup></b></div>
        <p class="widget-note" style="margin-top:6px">${n === 0 ? 'Das Komma muss nicht verschoben werden.'
          : n > 0 ? `Das Komma wird um <b>${n}</b> Stellen nach <b>links</b> verschoben → Exponent <b>+${n}</b>.`
            : `Das Komma wird um <b>${-n}</b> Stellen nach <b>rechts</b> verschoben → Exponent <b>−${-n}</b>.`}</p>`;
    };
    inp.oninput = upd; upd();
  });
})();
