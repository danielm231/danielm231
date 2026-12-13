/* Kern: Registrierung von Themen/Widgets, Fortschritt, Zahlen- und HTML-Helfer */
(function () {
  const M = (window.MATHE = { topics: [], widgets: {} });

  /** Ein neues Thema registrieren (siehe content/*.js und README). */
  M.registerTopic = (t) => { M.topics.push(t); };
  /** Ein interaktives Widget registrieren: fn(hostElement, config). */
  M.registerWidget = (name, fn) => { M.widgets[name] = fn; };

  /* ---------- Fortschritt (localStorage, mit Fallback im Speicher) ---------- */
  const KEY = 'mathe7.progress.v1';
  let mem = {};
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return mem; } };
  const save = (d) => { mem = d; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* ok */ } };
  M.progress = {
    get: (id) => load()[id] || null,
    markDone(id) {
      const d = load(); const o = d[id] || { n: 0 };
      o.done = true; o.n = (o.n || 0) + 1; d[id] = o; save(d);
    },
    reset() { save({}); },
  };

  /* ---------- Zufall ---------- */
  M.rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  M.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ---------- Zahlen ---------- */
  /** Zahl deutsch formatieren (Komma, echtes Minus). group: Tausenderabstand. */
  M.fmt = (x, opt = {}) => {
    if (typeof x === 'string') return x;
    let s = x.toFixed(12).replace(/0+$/, '').replace(/\.$/, '');
    if (s === '-0') s = '0';
    let [i, f] = s.split('.');
    const neg = i.startsWith('-'); if (neg) i = i.slice(1);
    if (opt.group && i.length > 4) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (neg ? '−' : '') + i + (f ? ',' + f : '');
  };
  /** Eingabe → Zahl (NaN wenn ungültig). Akzeptiert 2,5 / 2.5 / −3 / 1/2. */
  M.parse = (s) => {
    s = String(s).trim().replace(/[−–]/g, '-').replace(/[\s ]/g, '');
    if (!s) return NaN;
    const frac = s.match(/^([+-]?\d+(?:[.,]\d+)?)\/(\d+(?:[.,]\d+)?)$/);
    if (frac) return parseFloat(frac[1].replace(',', '.')) / parseFloat(frac[2].replace(',', '.'));
    s = s.replace(',', '.');
    if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
    return parseFloat(s);
  };
  M.close = (a, b) => Math.abs(a - b) <= 1e-9 * Math.abs(b) + 1e-12;

  /* ---------- HTML-Bausteine ---------- */
  const f = (v) => (typeof v === 'number' ? M.fmt(v) : v);
  /** Spaltenvektor als HTML: M.vec(3, 2) */
  M.vec = (...vals) => `<span class="vec">${vals.map((v) => `<span>${f(v)}</span>`).join('')}</span>`;
  /** Pfeil über Buchstaben: M.ar('AB') */
  M.ar = (name) => `<span class="ar">${name}</span>`;
  /** Punkt: M.pt('A', 1, 2) → A(1|2) */
  M.pt = (name, x, y) => `${name}(${M.fmt(x)}|${M.fmt(y)})`;
  M.pair = (x, y) => `(${M.fmt(x)}|${M.fmt(y)})`;
  M.pow = (base, e) => `${base}<sup>${M.fmt(e)}</sup>`;
  /** Differenz "a − b" mit Klammer um negatives b */
  M.sub = (a, b) => `${M.fmt(a)} − ${b < 0 ? '(' + M.fmt(b) + ')' : M.fmt(b)}`;
  M.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
})();
