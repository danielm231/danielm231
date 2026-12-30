/* Kapitel 1 · 1.2 Zehnerpotenzen (nach deinem Heft vom 23.10.) */
(function () {
  const M = window.MATHE;
  const { rnd, pick, fmt } = M;

  /** Ziffernfolge + Exponent → Dezimalschreibweise als String, z. B. ('43', 3 ) → "43000" */
  function digitsToString(D, shift) { // Wert = D × 10^shift
    if (shift >= 0) return D + '0'.repeat(shift);
    const k = -shift;
    if (k < D.length) return D.slice(0, D.length - k) + ',' + D.slice(D.length - k);
    return '0,' + '0'.repeat(k - D.length) + D;
  }
  const group = (s) => s.replace(/^(\d+)/, (m) => (m.length > 4 ? m.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : m));
  const expHtml = (n) => `10<sup>${n < 0 ? '−' + -n : n}</sup>`;

  /** Zufallszahl a·10^n mit 1 ≤ a < 10 */
  function randomSci() {
    const sig = pick([1, 2, 2, 3]);
    const mInt = rnd(10 ** (sig - 1), 10 ** sig - 1);
    const a = mInt / 10 ** (sig - 1);
    const n = pick([-9, -8, -7, -6, -5, -4, -3, -2, 3, 4, 5, 6, 7, 8, 9]);
    return { D: String(mInt), sig, a, n, text: group(digitsToString(String(mInt), n - (sig - 1))) };
  }

  const exercises = [
    {
      id: 'potenz-dez', group: 'Zehnerpotenzen berechnen', type: 'gen', title: 'Potenz → Dezimalzahl',
      make() {
        const n = rnd(-5, 5);
        return {
          prompt: `<p>Schreibe als Dezimalzahl: &nbsp; <span class="big">${expHtml(n)}</span></p>`, type: 'num', label: expHtml(n), answer: 10 ** n,
          hint: n < 0 ? 'Bei negativem Exponenten steht die 1 an der n-ten Nachkommastelle: 10<sup>−2</sup> = 0,01.' : 'Der Exponent sagt, wie viele Nullen hinter der 1 stehen.',
          explain: n < 0 ? `10<sup>${'−' + -n}</sup> = ${fmt(10 ** n)} (die 1 steht an der ${-n}. Nachkommastelle).` : `${expHtml(n)} = ${group(fmt(10 ** n))}.`,
        };
      },
    },
    {
      id: 'sci-zahl', type: 'gen', title: 'Zahl → a · 10ⁿ',
      make() {
        const r = randomSci();
        return {
          prompt: `<p>Schreibe <b class="big">${r.text}</b> in der Form <b>a · 10<sup>n</sup></b> mit 1 ≤ a &lt; 10.</p>`,
          type: 'multi', items: [{ type: 'num', label: 'a', answer: r.a }, { type: 'num', label: 'n', answer: r.n }],
          hint: 'Verschiebe das Komma so, dass nur eine Ziffer (≠ 0) davor steht. Zähle die Stellen: nach links → positiver Exponent, nach rechts → negativer.',
          explain: `${r.text} = ${fmt(r.a)} · ${expHtml(r.n)}`,
        };
      },
    },
    {
      id: 'sci-zurueck', type: 'gen', title: 'a · 10ⁿ → Zahl',
      make() {
        const r = randomSci();
        return {
          prompt: `<p>Schreibe ohne Zehnerpotenz: &nbsp; <b class="big">${fmt(r.a)} · ${expHtml(r.n)}</b></p>`,
          type: 'num', label: 'Zahl', answer: M.parse(digitsToString(r.D, r.n - (r.sig - 1))),
          hint: 'Verschiebe das Komma von a um |n| Stellen – bei positivem n nach rechts, bei negativem n nach links. Fehlende Stellen füllst du mit Nullen auf.',
          explain: `${fmt(r.a)} · ${expHtml(r.n)} = ${r.text}`,
        };
      },
    },
    {
      id: 'luecken', group: 'Verstehen', type: 'multi', title: 'Lückentext',
      prompt: '<p>Ergänze die Werte.</p>',
      items: [
        { type: 'num', pre: '10<sup>4</sup> =', answer: 10000 },
        { type: 'num', pre: '10<sup>0</sup> =', answer: 1 },
        { type: 'num', pre: '10<sup>−1</sup> =', answer: 0.1 },
        { type: 'num', pre: '10<sup>−3</sup> =', answer: 0.001 },
      ],
      explain: '10<sup>−n</sup> = 1 / 10<sup>n</sup>: Die 1 steht an der n-ten Nachkommastelle.',
    },
    {
      id: 'nachkomma', type: 'choice', title: 'Nachkommastellen',
      prompt: '<p>Wie viele <b>Nachkommastellen</b> hat die Dezimalzahl 10<sup>−5</sup>?</p>',
      options: ['4', '5', '6', '−5'], answer: 1,
      explain: '10<sup>−5</sup> = 0,00001 – die 1 steht an der 5. Nachkommastelle.',
    },
    {
      id: 'licht', group: 'Anwendungen', type: 'multi', title: 'Lichtgeschwindigkeit',
      prompt: '<p>Licht legt in einer Sekunde etwa <b>300 000 km</b> zurück. Schreibe als a · 10<sup>n</sup> (1 ≤ a &lt; 10).</p>',
      items: [{ type: 'num', label: 'a', answer: 3 }, { type: 'num', label: 'n', answer: 5 }],
      explain: '300 000 = 3 · 100 000 = 3 · 10<sup>5</sup>',
    },
    {
      id: 'sonne', type: 'multi', title: 'Erde – Sonne',
      prompt: '<p>Die Erde ist etwa <b>150 000 000 km</b> von der Sonne entfernt. Schreibe als a · 10<sup>n</sup> (1 ≤ a &lt; 10).</p>',
      items: [{ type: 'num', label: 'a', answer: 1.5 }, { type: 'num', label: 'n', answer: 8 }],
      explain: '150 000 000 = 1,5 · 100 000 000 = 1,5 · 10<sup>8</sup>',
    },
    {
      id: 'haar', type: 'multi', title: 'Dicke eines Haares',
      prompt: '<p>Ein Haar ist etwa <b>0,00007 m</b> dick. Schreibe als a · 10<sup>n</sup> (1 ≤ a &lt; 10).</p>',
      items: [{ type: 'num', label: 'a', answer: 7 }, { type: 'num', label: 'n', answer: -5 }],
      explain: '0,00007 = 7 · 0,00001 = 7 · 10<sup>−5</sup>',
    },
  ];

  M.registerTopic({
    id: 'zehnerpotenzen',
    chapter: 'Kapitel 1 · Zahlen & Potenzen',
    title: '1.2 Zehnerpotenzen',
    summary: 'Sehr große und sehr kleine Zahlen mit Potenzen der Basis 10 schreiben.',
    lessons: [
      {
        title: 'Potenzen mit der Basis 10',
        blocks: [
          { t: 'p', html: 'Es handelt sich dabei um Potenzen mit der <span class="hl-o">Basis 10</span>. Schau dir an, was beim Verkleinern des Exponenten passiert:' },
          {
            t: 'html', html: `<div class="calc mono" style="line-height:1.9">
            10<sup>4</sup> = 10·10·10·10 = 1<span class="hz">0000</span><br>
            10<sup>3</sup> = 10·10·10 = 1<span class="hz">000</span><br>
            10<sup>2</sup> = 10·10 = 1<span class="hz">00</span><br>
            10<sup>1</sup> = 10<br>
            10<sup>0</sup> = 1<br>
            10<sup>−1</sup> = (10/1)<sup>−1</sup> = (1/10)<sup>1</sup> = 1/10 = 0,<span class="hp">1</span><br>
            10<sup>−2</sup> = (10/1)<sup>−2</sup> = (1/10)<sup>2</sup> = 1/10 · 1/10 = 1/100 = 0,0<span class="hp">1</span><br>
            10<sup>−3</sup> = … = 0,00<span class="hp">1</span></div>` },
          { t: 'merke', html: '<p>Positiver Exponent <i>n</i>: Hinter der 1 stehen <span class="hz">n Nullen</span>.</p><p>Negativer Exponent −<i>n</i>: Die 1 steht an der <span class="hp">n-ten Nachkommastelle</span>.</p>' },
          { t: 'widget', name: 'powers', title: 'Schieberegler: 10ⁿ' },
          { t: 'ex', ex: { id: 'q1', type: 'num', prompt: '<p>Was ergibt 10<sup>6</sup>?</p>', label: '10<sup>6</sup>', answer: 1000000, explain: '6 Nullen hinter der 1.' } },
        ],
      },
      {
        title: 'Sehr große und sehr kleine Zahlen',
        blocks: [
          { t: 'p', html: 'Zehnerpotenzen verwendet man z. B., um <b>sehr große</b> oder <b>sehr kleine</b> Zahlen darzustellen.' },
          {
            t: 'html', html: `<table class="tbl mono">
            <tr><td>9 000 000</td><td>= 9 · <span class="hz">1 000 000</span></td><td>= 9 · 10<sup>6</sup></td></tr>
            <tr><td>43 000</td><td>= 43 · <span class="hz">1 000</span></td><td>= 43 · 10<sup>3</sup></td></tr>
            <tr><td>oder: 43 000</td><td>= 4,3 · <span class="hz">10 000</span></td><td>= 4,3 · 10<sup>4</sup></td></tr>
            <tr><td>0,5</td><td>= 5 · <span class="hp">0,1</span></td><td>= 5 · 10<sup>−1</sup></td></tr>
            <tr><td>0,0008</td><td>= 8 · <span class="hp">0,0001</span></td><td>= 8 · 10<sup>−4</sup></td></tr>
            <tr><td>0,000000012</td><td>= 1,2 · <span class="hp">0,00000001</span></td><td>= 1,2 · 10<sup>−8</sup></td></tr></table>
            <p class="widget-note">Beim letzten Beispiel: 8 Nachkommastellen → Exponent −8.</p>` },
          { t: 'merke', html: '<p>Meist wählt man die Schreibweise <b>a · 10<sup>n</sup> mit 1 ≤ a &lt; 10</b> (genau eine Ziffer ≠ 0 vor dem Komma). So sieht man sofort die Größenordnung der Zahl.</p>' },
          { t: 'widget', name: 'sci', title: 'Zahl umwandeln' },
        ],
      },
    ],
    exercises,
  });
})();
