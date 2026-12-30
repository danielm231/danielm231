/* Aufgaben-Engine.
 *
 * Aufgabentypen (siehe README für Beispiele):
 *   num     { prompt, answer, unit?, label? }
 *   vec     { prompt, answer:[x,y], label? }           Spaltenvektor
 *   pt      { prompt, answer:[x,y], label? }           Punkt (x|y)
 *   multi   { prompt, items:[{type:'num'|'vec'|'pt', label, pre?, answer | alts:[...] }] }
 *   choice  { prompt, options:[html], answer: index | [indices] }
 *   draw    { prompt, board:{...}, task:{kind:'vector'|'vectors'|'points', ...} }
 *   gen     { make: () => (eine der obigen Aufgaben) }  zufällig, mit "Neue Aufgabe"
 * Gemeinsame Felder: id, title, source, hint, explain, board (Hilfsbild bei num/vec/pt/multi/choice)
 */
(function () {
  const M = window.MATHE;
  const eq = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
  const key = (p) => M.fmt(p[0]) + '|' + M.fmt(p[1]);

  /* ---------- Eingabefelder ---------- */
  function buildItem(it) {
    const wrap = document.createElement('div');
    wrap.className = 'item';
    const inputs = [];
    const mk = () => {
      const i = document.createElement('input');
      i.type = 'text'; i.autocomplete = 'off'; i.autocapitalize = 'off'; i.spellcheck = false;
      inputs.push(i); return i;
    };
    const span = (html) => { const s = document.createElement('span'); s.innerHTML = html; return s; };
    if (it.pre) wrap.append(Object.assign(span(it.pre), { className: 'pre' }));
    if (it.type === 'num') {
      if (it.label) wrap.append(span(it.label + ' ='));
      wrap.append(mk());
      if (it.unit) wrap.append(span(it.unit));
    } else if (it.type === 'vec') {
      if (it.label) wrap.append(span(it.label + ' ='));
      const v = document.createElement('span'); v.className = 'vec';
      for (let k = 0; k < 2; k++) { const s = document.createElement('span'); s.append(mk()); v.append(s); }
      wrap.append(v);
    } else {
      if (it.label) wrap.append(span(it.label));
      wrap.append(span('('), mk(), span('|'), mk(), span(')'));
    }
    const answers = it.alts || [it.answer];
    const read = () => inputs.map((i) => M.parse(i.value));
    return {
      el: wrap, inputs,
      check() {
        const v = read();
        if (v.some(Number.isNaN)) return 'empty';
        const ok = answers.some((a) => [].concat(a).every((x, i) => M.close(v[i], x)));
        wrap.classList.remove('ok', 'bad'); wrap.classList.add(ok ? 'ok' : 'bad');
        return ok ? 'ok' : 'bad';
      },
      solution() {
        const a = answers[0];
        const val = it.type === 'num' ? M.fmt(a) + (it.unit ? ' ' + it.unit : '')
          : it.type === 'vec' ? M.vec(a[0], a[1]) : M.pair(a[0], a[1]);
        const lbl = it.label ? it.label + (it.type === 'pt' ? ' ' : ' = ') : '';
        const alt = answers.length > 1 ? ' <small>(auch möglich: ' + answers.slice(1).map((x) => it.type === 'vec' ? M.vec(x[0], x[1]) : M.pair(x[0], x[1])).join(', ') + ')</small>' : '';
        return `<p>${it.pre ? it.pre + ' ' : ''}${lbl}${val}${alt}</p>`;
      },
    };
  }

  /* ---------- Zeichenaufgaben ---------- */
  function checkDraw(board, t) {
    if (t.kind === 'points') {
      const ps = board.getPoints();
      if (!ps.length) return { ok: false, msg: 'Setze zuerst Punkte ins Koordinatensystem (antippen).' };
      const missing = t.targets.filter((q) => !ps.some((p) => eq(p, q)));
      const extra = ps.filter((p) => !t.targets.some((q) => eq(p, q)));
      if (!missing.length && !extra.length) return { ok: true };
      return { ok: false, msg: extra.length ? `${extra.length} Punkt(e) liegen an der falschen Stelle. Tippe auf einen Punkt, um ihn zu entfernen.` : `Es fehlen noch ${missing.length} Punkt(e).` };
    }
    const vs = board.getVectors();
    if (!vs.length) return { ok: false, msg: 'Zeichne zuerst einen Pfeil (von Fuß zu Spitze ziehen).' };
    const match = vs.filter((v) => eq([v.to[0] - v.from[0], v.to[1] - v.from[1]], t.coords));
    if (t.kind === 'vector') {
      const foot = t.foot === 'origin' ? [0, 0] : t.foot;
      const good = match.some((v) => !foot || eq(v.from, foot));
      if (good) return { ok: true };
      if (match.length && foot) return { ok: false, msg: `Die Koordinaten stimmen, aber der Fuß muss bei ${M.pair(foot[0], foot[1])} liegen.` };
      return { ok: false, msg: 'Die Koordinaten deines Pfeils stimmen noch nicht. Rechne: Spitze − Fuß.' };
    }
    // vectors: mehrere Repräsentanten
    const feet = []; match.forEach((v) => { if (!feet.some((f) => eq(f, v.from))) feet.push(v.from); });
    const hasOrigin = feet.some((f) => eq(f, [0, 0]));
    if (feet.length >= t.count && (!t.origin || hasOrigin)) return { ok: true };
    if (feet.length >= t.count) return { ok: false, msg: 'Einer der Pfeile soll im Ursprung (0|0) beginnen – das ist der Ortsvektor.' };
    return { ok: false, msg: `Bisher ${feet.length} passende(r) Pfeil(e) mit verschiedenen Fußpunkten – gesucht sind ${t.count}.` };
  }
  function drawSolution(ex, board) {
    const t = ex.task, c = board.cfg;
    if (t.kind === 'points') return t.targets.map((p, i) => ({ kind: 'pt', at: p, color: 'green', name: t.names ? t.names[i] : M.pair(p[0], p[1]) }));
    const feet = t.kind === 'vector' ? [t.foot === 'origin' || !t.foot ? [0, 0] : t.foot] : [[0, 0], [2, 2], [-2, -2]].slice(0, t.count);
    return feet.map((f) => ({ kind: 'vec', from: f, to: [f[0] + t.coords[0], f[1] + t.coords[1]], color: 'green', dashed: true }));
  }

  /* ---------- Eine Aufgabe zeichnen ---------- */
  function renderOne(host, ex, ctx, extra) {
    host.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'ex';
    const solvedBefore = !!(M.progress.get(ctx.id) || {}).done;
    card.classList.toggle('solved', solvedBefore);
    card.innerHTML = `
      <div class="ex-head"><span class="ex-title">${ex.title || 'Aufgabe'}${ex.source ? `<span class="ex-src">${ex.source}</span>` : ''}</span>
        <span class="ex-badge">${solvedBefore ? '✓ gelöst' : ''}</span></div>
      <div class="ex-prompt">${ex.prompt || ''}</div>
      <div class="ex-board"></div><div class="ex-body"></div>
      <div class="ex-actions"></div><div class="ex-fb" aria-live="polite"></div>`;
    host.append(card);
    const body = card.querySelector('.ex-body'), boardHost = card.querySelector('.ex-board');
    const actions = card.querySelector('.ex-actions'), fb = card.querySelector('.ex-fb');
    const badge = card.querySelector('.ex-badge');
    const type = ex.type;
    let items = [], board = null, solved = false, check, showSolution;

    const btn = (label, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + cls; b.textContent = label; b.onclick = fn; actions.append(b); return b; };
    const say = (cls, html) => { fb.innerHTML = html ? `<div class="fb ${cls}">${html}</div>` : ''; };
    const win = () => {
      if (solved) return; solved = true;
      M.progress.markDone(ctx.id);
      card.classList.add('solved'); badge.textContent = '✓ gelöst';
      if (ctx.onSolved) ctx.onSolved();
    };
    const okMsg = () => `<p><b>✓ Richtig!</b></p>${ex.explain ? `<p>${ex.explain}</p>` : ''}`;

    if (ex.board && type !== 'draw') {
      board = new M.Board(boardHost, ex.board);
    }

    if (type === 'draw') {
      const t = ex.task;
      board = new M.Board(boardHost, Object.assign({ mode: t.kind === 'points' ? 'points' : 'vector', readout: true, legs: t.kind !== 'points', snap: 1 }, ex.board));
      board.onChange = () => say('', '');
      check = () => {
        const r = checkDraw(board, t);
        if (r.ok) { say('ok', okMsg()); win(); } else say('bad', `<p>${r.msg}</p>`);
      };
      showSolution = () => { board.setGhost(drawSolution(ex, board)); say('sol', `<p><b>Lösung:</b> So sieht die richtige Zeichnung aus (grün gestrichelt).</p>${ex.explain ? `<p>${ex.explain}</p>` : ''}`); };
    } else if (type === 'choice') {
      const multiple = Array.isArray(ex.answer);
      const correct = [].concat(ex.answer);
      const opts = document.createElement('div'); opts.className = 'opts';
      const name = 'c' + Math.random().toString(36).slice(2);
      const nodes = ex.options.map((o, i) => {
        const l = document.createElement('label'); l.className = 'opt';
        l.innerHTML = `<input type="${multiple ? 'checkbox' : 'radio'}" name="${name}"><span>${o}</span>`;
        opts.append(l); return l;
      });
      body.append(opts);
      check = () => {
        const sel = nodes.map((n) => n.querySelector('input').checked);
        if (!sel.some(Boolean)) { say('info', '<p>Wähle zuerst eine Antwort aus.</p>'); return; }
        let all = true;
        nodes.forEach((n, i) => {
          const should = correct.includes(i), is = sel[i];
          n.classList.remove('ok', 'bad');
          if (is && should) n.classList.add('ok'); else if (is && !should) n.classList.add('bad');
          if (is !== should) all = false;
        });
        if (all) { say('ok', okMsg()); win(); } else say('bad', `<p>${multiple ? 'Noch nicht ganz – prüfe jede Aussage einzeln.' : 'Leider falsch – versuche es noch einmal.'}</p>`);
      };
      showSolution = () => {
        nodes.forEach((n, i) => { n.classList.remove('ok', 'bad'); if (correct.includes(i)) n.classList.add('ok'); });
        say('sol', `<p><b>Lösung:</b> ${correct.map((i) => ex.options[i]).join(' · ')}</p>${ex.explain ? `<p>${ex.explain}</p>` : ''}`);
      };
    } else {
      const defs = type === 'multi' ? ex.items : [{ type, label: ex.label, unit: ex.unit, answer: ex.answer, alts: ex.alts }];
      items = defs.map(buildItem);
      items.forEach((it) => { body.append(it.el); it.inputs.forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); })); });
      check = () => {
        const res = items.map((it) => it.check());
        if (res.includes('empty')) { say('info', '<p>Fülle zuerst alle Felder aus.</p>'); items.forEach((it, i) => { if (res[i] === 'empty') it.el.classList.remove('ok', 'bad'); }); return; }
        const bad = res.filter((r) => r === 'bad').length;
        if (!bad) { say('ok', okMsg()); win(); }
        else say('bad', `<p>${items.length > 1 ? `${items.length - bad} von ${items.length} richtig. Die roten Felder prüfst du noch einmal.` : 'Leider noch nicht richtig. Versuch es noch einmal oder schau dir den Tipp an.'}</p>`);
      };
      showSolution = () => { say('sol', `<p><b>Lösung:</b></p>${items.map((i) => i.solution()).join('')}${ex.explain ? `<p>${ex.explain}</p>` : ''}`); };
    }

    btn('Prüfen', '', () => check());
    if (ex.hint) btn('Tipp', 'alt', () => say('info', `<p>💡 ${ex.hint}</p>`));
    btn('Lösung zeigen', 'ghost', () => showSolution());
    if (extra && extra.again) btn('↻ Neue Aufgabe', 'green', extra.again);
  }

  /** Aufgabe (auch Generator) in host darstellen. ctx = { id, onSolved } */
  M.renderExercise = function (host, ex, ctx) {
    if (ex.type === 'gen') {
      const build = () => renderOne(host, Object.assign({ title: ex.title, source: ex.source }, ex.make()), ctx, { again: build });
      build();
    } else renderOne(host, ex, ctx, null);
  };
})();
