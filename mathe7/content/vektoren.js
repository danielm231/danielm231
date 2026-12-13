/* Kapitel 2 · 2.3 Vektoren (Buch S. 34/35 + dein Heft vom 20.11.) */
(function () {
  const M = window.MATHE;
  const { ar, vec, pair, fmt, rnd, pick } = M;

  const P = { A: [0, -1], B: [-2, -1], C: [0, 0], D: [1, -3] };
  const diff = (n) => [P[n[1]][0] - P[n[0]][0], P[n[1]][1] - P[n[0]][1]];

  /** Zeichenaufgabe "Zeichne einen Vektor" */
  const drawVec = (id, name, coords, extra = {}) => ({
    id, type: 'draw', title: `Vektor ${name}`, source: 'Buch S. 35 · Nr. 3',
    prompt: `<p>Zeichne einen Pfeil, der zum Vektor ${ar(name)} = ${vec(coords[0], coords[1])} gehört. Der Fuß darf an einer beliebigen Stelle liegen.</p>`,
    board: Object.assign({ xmin: -6, xmax: 8, ymin: -6, ymax: 6, cell: 28, snap: 0.5 }, extra.board),
    task: { kind: 'vector', coords },
    hint: `Von Fuß aus ${coords[0] >= 0 ? coords[0] + ' nach rechts' : -coords[0] + ' nach links'}, ${coords[1] >= 0 ? coords[1] + ' nach oben' : -coords[1] + ' nach unten'}.`,
    explain: 'Die erste Koordinate sagt, wie weit der Pfeil nach rechts (+) oder links (−) geht, die zweite, wie weit nach oben (+) oder unten (−).',
  });

  const exercises = [
    /* ---- Verständnis ---- */
    {
      id: 'lesen', group: 'Koordinaten verstehen', type: 'choice', title: 'Richtung ablesen',
      prompt: `<p>Der Vektor ${ar('CD')} = ${vec(-4, -1)} bedeutet:</p>`,
      options: ['4 nach rechts und 1 nach oben', '4 nach links und 1 nach unten', '4 nach links und 1 nach oben', '1 nach links und 4 nach unten'], answer: 1,
      explain: 'Die erste Koordinate −4: 4 nach links. Die zweite Koordinate −1: 1 nach unten.',
    },
    {
      id: 'ablesen-note', type: 'multi', title: 'Koordinaten aus Fuß und Spitze', source: 'Heft 2.1 a)',
      prompt: '<p>Der Pfeil beginnt bei <b>A(1|2)</b> und endet bei <b>B(5|4)</b>. Gib die Koordinaten des Vektors an.</p>',
      board: { xmin: -1, xmax: 7, ymin: -1, ymax: 6, cell: 36, shapes: [{ kind: 'vec', from: [1, 2], to: [5, 4], color: 'red', name: 'AB' }, { kind: 'pt', at: [1, 2], name: 'A(1|2)', color: 'gray' }, { kind: 'pt', at: [5, 4], name: 'B(5|4)', color: 'gray' }] },
      items: [{ type: 'vec', label: ar('AB'), answer: [4, 2] }],
      hint: 'Spitze minus Fuß: x-Koordinate 5 − 1, y-Koordinate 4 − 2.',
      explain: `${ar('AB')} = ${vec('5 − 1', '4 − 2')} = ${vec(4, 2)}`,
    },
    {
      id: 'repr-choice', type: 'choice', title: 'Repräsentanten', source: 'Heft 2.1 b)',
      prompt: '<p>Zwei Pfeile gehören zum <b>gleichen Vektor</b>. Was gilt dann?</p>',
      options: ['Sie haben die gleichen Koordinaten, aber (meist) verschiedene Anfangspunkte.', 'Sie beginnen im selben Punkt.', 'Sie haben verschiedene Längen.', 'Sie sind senkrecht zueinander.'], answer: 0,
      explain: 'Die Pfeile heißen Repräsentanten (= Vertreter) des Vektors.',
    },

    /* ---- Zeichnen ---- */
    {
      id: 'u2', group: 'Vektoren zeichnen', type: 'draw', title: 'Drei Vertreter (a)', source: 'Buch S. 35 · Nr. 2a',
      prompt: `<p>Zeichne <b>drei Vertreter</b> des Vektors <span class="ar">a</span> = ${vec(2, 0)}. Einer davon soll ein <b>Ortsvektor</b> sein.</p>`,
      board: { xmin: -5, xmax: 8, ymin: -5, ymax: 5, cell: 30, group: true, snap: 1, hint: 'Ortsvektor = Fuß im Ursprung (0|0).' },
      task: { kind: 'vectors', coords: [2, 0], count: 3, origin: true },
      hint: 'Zeichne einen Pfeil vom Ursprung aus, zwei weitere an beliebigen anderen Stellen – alle mit 2 nach rechts und 0 nach oben.',
      explain: 'Alle Pfeile mit den Koordinaten (2|0) gehören zum selben Vektor, auch wenn sie an verschiedenen Orten beginnen.',
    },
    {
      id: 'u2b', type: 'draw', title: 'Drei Vertreter (b)', source: 'Buch S. 35 · Nr. 2b',
      prompt: `<p>Zeichne <b>drei Vertreter</b> des Vektors <span class="ar">b</span> = ${vec(0, '−4,5')}. Einer davon soll ein <b>Ortsvektor</b> sein.</p>`,
      board: { xmin: -5, xmax: 8, ymin: -6, ymax: 6, cell: 28, group: true, snap: 0.5 },
      task: { kind: 'vectors', coords: [0, -4.5], count: 3, origin: true },
      hint: 'x-Koordinate 0: kein Schritt zur Seite. y-Koordinate −4,5: viereinhalb Kästchen nach unten (Zeichenhilfe: Halbe Kästchen sind möglich).',
    },
    {
      id: 'u2c', type: 'draw', title: 'Drei Vertreter (c)', source: 'Buch S. 35 · Nr. 2c',
      prompt: `<p>Zeichne <b>drei Vertreter</b> des Vektors <span class="ar">c</span> = ${vec(-3, 2)}. Einer davon soll ein <b>Ortsvektor</b> sein.</p>`,
      board: { xmin: -6, xmax: 7, ymin: -4, ymax: 6, cell: 30, group: true, snap: 1 },
      task: { kind: 'vectors', coords: [-3, 2], count: 3, origin: true },
      hint: '3 nach links, 2 nach oben – vom Ursprung aus und von zwei anderen Punkten aus.',
    },
    drawVec('u3a', 'AB', [3.5, 0]),
    drawVec('u3b', 'CD', [-2, 3]),
    drawVec('u3c', 'GH', [-1, -3]),
    drawVec('u3d', 'NO', [-1.5, 2.5]),
    {
      id: 'gen-draw', type: 'gen', title: 'Pfeil mit vorgegebenem Fuß',
      make() {
        let v; do { v = [rnd(-4, 4), rnd(-4, 4)]; } while (!v[0] && !v[1]);
        const f = [rnd(-3, 3), rnd(-3, 3)];
        return {
          prompt: `<p>Zeichne den Pfeil ${ar('AB')} mit dem Fuß <b>A${pair(f[0], f[1])}</b> und ${ar('AB')} = ${vec(v[0], v[1])}.</p>`,
          type: 'draw', board: { xmin: -8, xmax: 8, ymin: -8, ymax: 8, cell: 24, shapes: [{ kind: 'pt', at: f, name: 'A', color: 'red' }] },
          task: { kind: 'vector', coords: v, foot: f },
          hint: 'Beginne bei A und gehe zuerst in x-Richtung, dann in y-Richtung.', explain: `B = A + v = ${pair(f[0] + v[0], f[1] + v[1])}`,
        };
      },
    },

    /* ---- Rechnen ---- */
    {
      id: 'u4', group: 'Vektoren berechnen', type: 'multi', title: 'Vektoren aus Punkten', source: 'Buch S. 35 · Nr. 4',
      prompt: `<p>Berechne die Koordinaten der Vektoren aus den Punkten A(0|−1), B(−2|−1), C(0|0), D(1|−3).</p>`,
      board: { xmin: -4, xmax: 4, ymin: -5, ymax: 2, cell: 34, shapes: Object.entries(P).map(([n, p]) => ({ kind: 'pt', at: p, name: n, color: 'blue' })) },
      items: ['AB', 'BC', 'CB', 'CD', 'AD', 'CA', 'DB', 'DA'].map((n) => ({ type: 'vec', label: ar(n), answer: diff(n) })),
      hint: '„Spitze minus Fuß“: Der erste Buchstabe ist der Fuß, der zweite die Spitze.',
      explain: `Beispiel ${ar('DB')} = B − D = ${vec('−2 − 1', '−1 − (−3)')} = ${vec(-3, 2)}.`,
    },
    {
      id: 'u4o', type: 'multi', title: 'Ortsvektoren', source: 'Buch S. 35 · Nr. 4 (rechts)',
      prompt: `<p>Gegeben ist A(−1|3). Dann ist ${ar('OA')} = ${vec('−1 − 0', '3 − 0')} = ${vec(-1, 3)}. Berechne ebenso die Ortsvektoren zu B(−1|−2), C(4|−1) und D(3|1). <i>Was fällt dir auf?</i></p>`,
      items: [
        { type: 'vec', label: ar('OB'), answer: [-1, -2] }, { type: 'vec', label: ar('OC'), answer: [4, -1] }, { type: 'vec', label: ar('OD'), answer: [3, 1] },
      ],
      hint: 'O ist der Ursprung (0|0). Spitze minus Fuß – der Fuß ist hier (0|0).',
      explain: 'Auffällig: Die Koordinaten des Ortsvektors sind <b>die gleichen wie die Koordinaten des Punktes</b>.',
    },
    {
      id: 'u6', type: 'multi', title: 'Gesuchte Koordinaten (Tabelle)', source: 'Buch S. 35 · Nr. 6',
      prompt: '<p>Berechne die gesuchten Koordinaten. Es gilt immer: <b>PQ = Q − P</b>.</p>',
      items: [
        { type: 'vec', pre: 'a) P(−2|3), Q(6|−1):', label: ar('PQ'), answer: [8, -4] },
        { type: 'pt', pre: 'b) P(4|−1), PQ = (−3|−3):', label: 'Q', answer: [1, -4] },
        { type: 'pt', pre: 'c) Q(2|0), PQ = (−2|3):', label: 'P', answer: [4, -3] },
        { type: 'pt', pre: 'd) P(2|−3,3), PQ = (−0,9|−1,5):', label: 'Q', answer: [1.1, -4.8] },
        { type: 'num', pre: 'e) P(x|0), Q(−2|y), PQ = (12,5|−9,5):', label: 'x', answer: -14.5 },
        { type: 'num', pre: '&nbsp;', label: 'y', answer: -9.5 },
        { type: 'num', pre: 'f) P(−2|4), Q(x|0,5), PQ = (3|y):', label: 'x', answer: 1 },
        { type: 'num', pre: '&nbsp;', label: 'y', answer: -3.5 },
        { type: 'num', pre: 'g) P(0,7|y), Q(−4|2,5), PQ = (x|2,5):', label: 'x', answer: -4.7 },
        { type: 'num', pre: '&nbsp;', label: 'y', answer: 0 },
      ],
      hint: 'Stelle für jede Koordinate die Gleichung auf, z. B. x-Koordinate: x<sub>Q</sub> − x<sub>P</sub> = x<sub>PQ</sub>, und löse nach der gesuchten Größe auf. Fehlt Q: Q = P + PQ. Fehlt P: P = Q − PQ.',
    },
    {
      id: 'u7', type: 'multi', title: 'Dreieck verschieben', source: 'Buch S. 35 · Nr. 7',
      prompt: `<p>Das Dreieck ABC mit A(−2|−3), B(4|0) und C(1|4) wird durch einen Vektor <span class="ar">v</span> so abgebildet, dass A′(0|−1) ein Bildpunkt ist. Berechne die Koordinaten von <span class="ar">v</span> und die der Bildpunkte B′ und C′.</p>`,
      board: { xmin: -4, xmax: 9, ymin: -5, ymax: 7, cell: 28, shapes: [{ kind: 'poly', pts: [[-2, -3], [4, 0], [1, 4]], names: ['A', 'B', 'C'], color: 'gray' }, { kind: 'pt', at: [0, -1], name: 'A′', color: 'blue' }] },
      items: [{ type: 'vec', label: '<span class="ar">v</span>', answer: [2, 2] }, { type: 'pt', label: 'B′', answer: [6, 2] }, { type: 'pt', label: 'C′', answer: [3, 6] }],
      hint: `Der Vektor <span class="ar">v</span> = ${ar('AA′')} = A′ − A. Danach: B′ = B + <span class="ar">v</span>, C′ = C + <span class="ar">v</span>.`,
      explain: `<span class="ar">v</span> = ${vec('0 − (−2)', '−1 − (−3)')} = ${vec(2, 2)}; B′ = (4+2|0+2) = (6|2); C′ = (1+2|4+2) = (3|6).`,
    },

    /* ---- Zufallsaufgaben ---- */
    {
      id: 'gen-ab', group: 'Zufallsaufgaben (unendlich viele)', type: 'gen', title: 'Spitze − Fuß',
      make() {
        const half = Math.random() < 0.3;
        const r = () => (half ? rnd(-10, 10) / 2 : rnd(-6, 6));
        let A, B; do { A = [r(), r()]; B = [r(), r()]; } while (A[0] === B[0] && A[1] === B[1]);
        const v = [B[0] - A[0], B[1] - A[1]];
        return {
          prompt: `<p>Berechne ${ar('AB')} für <b>A${pair(A[0], A[1])}</b> und <b>B${pair(B[0], B[1])}</b>.</p>`,
          type: 'vec', label: ar('AB'), answer: v,
          hint: 'Spitze − Fuß: B minus A.', explain: `${ar('AB')} = ${vec(M.sub(B[0], A[0]), M.sub(B[1], A[1]))} = ${vec(v[0], v[1])}`,
        };
      },
    },
    {
      id: 'gen-tip', type: 'gen', title: 'Spitze gesucht',
      make() {
        const A = [rnd(-5, 5), rnd(-5, 5)], v = [rnd(-5, 5), rnd(-5, 5)];
        return {
          prompt: `<p>Ein Pfeil beginnt bei <b>A${pair(A[0], A[1])}</b> und gehört zum Vektor ${ar('AB')} = ${vec(v[0], v[1])}. Wo liegt die Spitze <b>B</b>?</p>`,
          type: 'pt', label: 'B', answer: [A[0] + v[0], A[1] + v[1]],
          hint: 'Spitze = Fuß + Vektor.', explain: `B = A + ${ar('AB')} = ${pair(A[0] + v[0], A[1] + v[1])}`,
        };
      },
    },
    {
      id: 'gen-foot', type: 'gen', title: 'Fuß gesucht',
      make() {
        const B = [rnd(-5, 5), rnd(-5, 5)], v = [rnd(-5, 5), rnd(-5, 5)];
        return {
          prompt: `<p>Ein Pfeil endet bei <b>B${pair(B[0], B[1])}</b> und gehört zum Vektor ${ar('AB')} = ${vec(v[0], v[1])}. Wo liegt der Fuß <b>A</b>?</p>`,
          type: 'pt', label: 'A', answer: [B[0] - v[0], B[1] - v[1]],
          hint: 'Fuß = Spitze − Vektor.', explain: `A = B − ${ar('AB')} = ${pair(B[0] - v[0], B[1] - v[1])}`,
        };
      },
    },
  ];

  M.registerTopic({
    id: 'vektoren',
    chapter: 'Kapitel 2 · Parallelverschiebung & Vektoren',
    title: '2.3 Vektoren',
    summary: 'Vektoren als Pfeilklassen, Koordinaten, Repräsentanten, Ortsvektoren und „Spitze − Fuß“. Mit Zeichenfeld!',
    lessons: [
      {
        title: 'Vektoren und ihre Repräsentanten',
        blocks: [
          { t: 'p', html: 'Alle Pfeile, die zu einer Parallelverschiebung gehören, sind gleich lang und parallel. Für die Gesamtheit aller dieser Pfeile führen wir einen neuen Begriff ein: den <b>Vektor</b> <span class="ar">v</span>.' },
          { t: 'merke', html: `<p>Ein <b>Vektor</b> <span class="ar">v</span> ist die unendlich große Menge aller Verschiebungspfeile, die zu einer bestimmten Parallelverschiebung gehören. Jeder Punkt der Zeichenebene wird dadurch in einen Bildpunkt verschoben: <span class="ar">v</span> = {${ar('AA′')}, ${ar('BB′')}, ${ar('CC′')}, …}.</p>
            <p>Weil jeder Verschiebungspfeil aus zwei Punkten einen Vektor eindeutig „repräsentiert“, kann man einen solchen Pfeil auch anstelle dieses Vektors verwenden: <span class="ar">v</span> = ${ar('AA′')}, <span class="ar">v</span> = ${ar('BB′')}, …</p>` },
          { t: 'h', text: 'Repräsentanten (= Vertreter)' },
          { t: 'p', html: 'Die Pfeile besitzen die <span class="hl-g">gleichen Koordinaten</span>, haben aber <span class="hl-o">verschiedene Anfangspunkte</span>.' },
          { t: 'widget', name: 'repr', title: 'Repräsentanten zeichnen', cfg: { v: [3, 2] } },
          { t: 'ex', ex: { id: 'q-repr', type: 'choice', prompt: '<p>Cindy sagt: „Zu einer Parallelverschiebung gehören genau 4 Pfeile.“ Marco sagt: „14.“ Wer hat recht?</p>', options: ['Cindy', 'Marco', 'Keiner – es gibt unendlich viele Pfeile.'], answer: 2, explain: 'Man kann in jedem Punkt der Ebene einen Pfeil ansetzen – der Vektor ist die <b>unendlich große</b> Menge aller dieser Pfeile.' } },
        ],
      },
      {
        title: 'Koordinaten eines Vektors',
        blocks: [
          { t: 'p', html: 'Wenn wir von einer Parallelverschiebung nur einen einzigen Pfeil kennen, dann kennen wir damit auch ihren Vektor. Sein Anfangspunkt heißt <b>Fuß</b>, sein Endpunkt <b>Spitze</b>. Im Koordinatensystem verwendet man für Vektoren eine <span class="hl-o">Spaltenschreibweise</span>.' },
          { t: 'bsp', title: 'Beispiel aus dem Heft', html: `<p>${ar('AB')} = ${vec(4, 2)} &nbsp;←&nbsp; <span class="hl-b">x-Koordinate</span> (+ rechts / − links)<br>
            <span style="display:inline-block;width:6.2em"></span>←&nbsp; <span class="hl-g">y-Koordinate</span> (+ oben / − unten)</p>
            <p>A(1|2), B(5|4): Von A aus 4 nach rechts und 2 nach oben.</p>` },
          {
            t: 'bsp', title: 'Beispiele aus dem Buch', html: `<p>① <span class="ar">v</span> = ${ar('AB')} = ${vec(3, 2)} bedeutet: Der Vektor <span class="ar">v</span>, vertreten durch den Pfeil ${ar('AB')}, hat die Koordinaten 3 und 2 („3 nach rechts, 2 nach oben“).</p>
            <p>② <span class="ar">w</span> = ${ar('CD')} = ${vec(-4, -1)} bedeutet: 4 nach links und 1 nach unten.</p>` },
          { t: 'widget', name: 'board', title: 'Zeichne einen Vektor – und lies die Koordinaten ab' },
          { t: 'ex', ex: { id: 'q-koord', type: 'vec', prompt: `<p>Ein Pfeil geht 5 nach links und 3 nach oben. Welche Koordinaten hat der Vektor?</p>`, label: '<span class="ar">v</span>', answer: [-5, 3], explain: 'Links ist negativ: x = −5. Oben ist positiv: y = 3.' } },
        ],
      },
      {
        title: 'Berechnung von Vektoren: „Spitze − Fuß“',
        blocks: [
          { t: 'p', html: 'Ein Vektor ist durch <b>Fuß und Spitze</b> eindeutig festgelegt. Seine Koordinaten berechnet man, indem man von den Koordinaten der Spitze die Koordinaten des Fußes subtrahiert.' },
          { t: 'merke', html: `<p><b>Allgemein:</b> &nbsp; ${ar('AB')} = ${vec('x<sub>B</sub> − x<sub>A</sub>', 'y<sub>B</sub> − y<sub>A</sub>')} &nbsp; <span class="hl-o">„Spitze − Fuß“</span></p>` },
          {
            t: 'bsp', title: 'Beispiel aus dem Heft', html: `<p>A(1,5|1) ist der <span class="hl-o">Fuß</span>, B(4|5) die <span class="hl-o">Spitze</span>.</p>
            <p>Abgelesen: ${ar('AB')} = ${vec('2,5', 4)}</p>
            <p>Berechnet: ${ar('AB')} = ${vec('4 − 1,5', '5 − 1')} = ${vec('2,5', 4)}</p>` },
          { t: 'bsp', title: 'Beispiel aus dem Buch', html: `<p>B(1|3) und A(4|2): ${ar('AB')} = ${vec('1 − 4', '3 − 2')} = ${vec(-3, 1)} (3 nach links, 1 nach oben).</p>` },
          { t: 'widget', name: 'board', title: 'Probiere es selbst', cfg: { xmin: -1, xmax: 8, ymin: -1, ymax: 7, snap: 0.5, cell: 38, hint: 'Setze Fuß und Spitze (auch auf halbe Kästchen) und vergleiche die Rechnung „Spitze − Fuß“ mit dem, was du am Bild abliest.' } },
          { t: 'ex', ex: { id: 'q-sf', type: 'vec', prompt: '<p>A(2|−1), B(−3|4). Berechne den Vektor.</p>', label: ar('AB'), answer: [-5, 5], explain: `${ar('AB')} = ${vec('−3 − 2', '4 − (−1)')} = ${vec(-5, 5)}` } },
        ],
      },
      {
        title: 'Ortsvektoren',
        blocks: [
          { t: 'merke', html: '<p>Alle Vektoren, die ihren <b>Fuß im Ursprung</b> haben, heißen <span class="hl-o">Ortsvektoren</span>. Ihre Koordinaten in Spaltenschreibweise sind die gleichen wie die ihrer Spitze.</p>' },
          { t: 'bsp', title: 'Beispiel', html: `<p>A(−1|3): ${ar('OA')} = ${vec('−1 − 0', '3 − 0')} = ${vec(-1, 3)}</p>` },
          { t: 'widget', name: 'board', title: 'Ortsvektoren', cfg: { hint: 'Beginne im Ursprung (0|0) und ziehe zu einem Punkt deiner Wahl. Vergleiche die Koordinaten des Vektors mit denen der Spitze!' } },
          { t: 'ex', ex: { id: 'q-ort', type: 'vec', prompt: '<p>Der Punkt P(6|−2) ist gegeben. Wie lautet der Ortsvektor zu P?</p>', label: ar('OP'), answer: [6, -2], explain: 'Beim Ortsvektor sind die Koordinaten gleich denen der Spitze.' } },
        ],
      },
    ],
    exercises,
  });
})();
