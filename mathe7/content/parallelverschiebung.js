/* Kapitel 2 · 2.2 Die Parallelverschiebung – eine neue Kongruenzabbildung (Buch S. 32/33) */
(function () {
  const M = window.MATHE;
  const { ar, pair } = M;

  const tri = [[1, 1], [4, 1], [2, 3]];

  const exercises = [
    {
      id: 'merke1', group: 'Verstehen', type: 'choice', title: 'Fixpunkte',
      prompt: '<p>Gibt es bei einer Parallelverschiebung (mit einem Pfeil ≠ Nullpfeil) <b>Fixpunkte</b>?</p>',
      options: ['Ja, genau einen.', 'Ja, unendlich viele.', 'Nein, keine.'], answer: 2,
      explain: 'Alle Punkte der Zeichenebene werden verschoben – deshalb gibt es keine Fixpunkte und keine Fixpunktgerade.',
    },
    {
      id: 'fixgerade', type: 'choice', title: 'Fixgeraden',
      prompt: '<p>Welche Geraden sind bei einer Parallelverschiebung <b>Fixgeraden</b> (die Gerade wird auf sich selbst abgebildet)?</p>',
      options: ['Alle Geraden senkrecht zum Verschiebungspfeil.', 'Alle Geraden, die parallel zum Verschiebungspfeil liegen.', 'Keine Gerade.'], answer: 1,
      explain: 'Verschiebt man eine Gerade entlang ihrer eigenen Richtung, landet sie wieder auf sich selbst. Fixpunkte gibt es trotzdem keine.',
    },
    {
      id: 'eig', type: 'choice', title: 'Aussagen prüfen',
      prompt: '<p>Welche Aussagen über eine Parallelverschiebung stimmen? <i>(Mehrere Antworten möglich)</i></p>',
      options: ['Urbild und Bild sind zueinander kongruent.', 'Urbild und Bild haben den gleichen Umlaufsinn.', 'Einander entsprechende Streckenlängen sind gleich.', 'Parallelen werden auf Parallelen abgebildet.', 'Die Verschiebungspfeile sind unterschiedlich lang.'],
      answer: [0, 1, 2, 3],
      explain: 'Alle Verschiebungspfeile sind <b>gleich lang und parallel</b> – deshalb ist die letzte Aussage falsch.',
    },

    {
      id: 'zeichnen', group: 'Dreieck verschieben', type: 'draw', title: 'Dreieck verschieben',
      prompt: `<p>Verschiebe das Dreieck ABC mit <span class="ar">v</span> = ${M.vec(3, 2)}. Setze die Bildpunkte <b>A′, B′, C′</b> (antippen).</p>`,
      board: { xmin: -1, xmax: 10, ymin: -1, ymax: 7, cell: 36, shapes: [{ kind: 'poly', pts: tri, names: ['A', 'B', 'C'], color: 'gray' }], hint: 'Tippe auf einen Gitterpunkt, um einen Punkt zu setzen; tippe ihn nochmal an, um ihn zu entfernen.' },
      task: { kind: 'points', targets: [[4, 3], [7, 3], [5, 5]], names: ['A′', 'B′', 'C′'] },
      hint: 'A′ = A + v: Gehe von A drei Kästchen nach rechts und zwei nach oben. Mache es mit B und C genauso.',
      explain: 'A′(4|3), B′(7|3), C′(5|5)',
    },

    {
      id: 'u3', group: 'Aufgaben aus dem Buch', type: 'multi', title: 'Parallelogramm verschieben', source: 'Buch S. 33 · Nr. 3',
      prompt: `<p>Das Parallelogramm ABCD soll auf das Parallelogramm A′B′C′D′ verschoben werden. Gegeben sind:
        A(−2|2), B(−1|−1), C(5|0), B′(2|−2) und D′(7|2). Ermittle die Koordinaten der <b>fehlenden Punkte</b> in Urbild und Bild.</p>`,
      board: { xmin: -4, xmax: 10, ymin: -4, ymax: 5, cell: 30, shapes: [
        { kind: 'pt', at: [-2, 2], name: 'A', color: 'gray' }, { kind: 'pt', at: [-1, -1], name: 'B', color: 'gray' }, { kind: 'pt', at: [5, 0], name: 'C', color: 'gray' },
        { kind: 'pt', at: [2, -2], name: 'B′', color: 'blue' }, { kind: 'pt', at: [7, 2], name: 'D′', color: 'blue' }] },
      items: [
        { type: 'pt', label: 'A′', answer: [1, 1] },
        { type: 'pt', label: 'C′', answer: [8, -1] },
        { type: 'pt', label: 'D', answer: [4, 3] },
      ],
      hint: `Aus B und B′ bekommst du den Verschiebungsvektor: ${ar('BB′')} = B′ − B. Addiere ihn dann zu A und C. D bekommst du rückwärts: D = D′ − v.`,
      explain: `${ar('BB′')} = ${M.vec('2 − (−1)', '−2 − (−1)')} = ${M.vec(3, -1)}. Also A′ = A + v = (1|1), C′ = C + v = (8|−1), D = D′ − v = (4|3).`,
    },
    {
      id: 'u4a', type: 'multi', title: 'Gerade verschieben (a)', source: 'Buch S. 33 · Nr. 4a',
      prompt: '<p>Gegeben sind A(−2|4) und B(6|2), dadurch ist die Gerade g = AB festgelegt. Die Gerade g′ entsteht durch eine Verschiebung mit einem Pfeil, der <b>3 cm lang</b> ist und parallel zur y-Achse <b>nach unten</b> verläuft (1 LE = 1 cm). Bestimme die Koordinaten von A′ und B′.</p>',
      board: { xmin: -4, xmax: 8, ymin: -3, ymax: 6, cell: 30, shapes: [{ kind: 'seg', from: [-4, 4.5], to: [8, 1.5], color: 'gray', dashed: true }, { kind: 'pt', at: [-2, 4], name: 'A', color: 'gray' }, { kind: 'pt', at: [6, 2], name: 'B', color: 'gray' }] },
      items: [{ type: 'pt', label: 'A′', answer: [-2, 1] }, { type: 'pt', label: 'B′', answer: [6, -1] }],
      hint: 'Nach unten parallel zur y-Achse: x bleibt gleich, y wird um 3 kleiner. Vektor v = (0|−3).',
      explain: `v = ${M.vec(0, -3)} → A′(−2|1), B′(6|−1).`,
    },
    {
      id: 'u4b', type: 'choice', title: 'Gerade verschieben (b)', source: 'Buch S. 33 · Nr. 4b',
      prompt: `<p>Gegeben ist die Gerade g = AB. Welche Gerade g′ erhält man, wenn man g durch den Pfeil ${ar('AB')} verschiebt?</p>`,
      options: ['Eine Gerade, die parallel zu g, aber nicht gleich g ist.', 'Die Gerade g selbst (g′ = g).', 'Eine Gerade, die senkrecht auf g steht.'], answer: 1,
      explain: `Der Pfeil ${ar('AB')} liegt auf g, also parallel zu g. Die Gerade wird entlang sich selbst verschoben: g′ = g (g ist eine Fixgerade).`,
    },
    {
      id: 'u7a', type: 'multi', title: 'Zwei Lösungen (a): der Pfeil', source: 'Buch S. 33 · Nr. 7a',
      prompt: `<p>Gegeben sind A(1|2), B(5|2), C(3|4), P(−3|4) und Q(5|−2). Das Dreieck ABC soll so verschoben werden, dass ${ar('BB′')} <b>5 LE lang</b> ist und die Gerade PQ <b>Fixgerade</b> ist.</p>
        <p>Der Verschiebungspfeil muss dann parallel zu ${ar('PQ')} sein. Bestimme einen passenden Vektor <span class="ar">v</span> <i>(es gibt zwei Lösungen, eine genügt)</i>.</p>`,
      board: { xmin: -5, xmax: 10, ymin: -4, ymax: 7, cell: 28, shapes: [
        { kind: 'poly', pts: [[1, 2], [5, 2], [3, 4]], names: ['A', 'B', 'C'], color: 'gray' },
        { kind: 'pt', at: [-3, 4], name: 'P', color: 'orange' }, { kind: 'pt', at: [5, -2], name: 'Q', color: 'orange' },
        { kind: 'seg', from: [-3, 4], to: [5, -2], color: 'orange' }] },
      items: [{ type: 'vec', label: '<span class="ar">v</span>', alts: [[4, -3], [-4, 3]] }],
      hint: `${ar('PQ')} = Q − P = (8|−6) hat die Länge 10. Der gesuchte Pfeil hat die halbe Länge 5 und die gleiche (oder die entgegengesetzte) Richtung → halbiere ${ar('PQ')}.`,
      explain: `${ar('PQ')} = ${M.vec(8, -6)} (Länge 10). Halbiert: <span class="ar">v</span> = ${M.vec(4, -3)} oder <span class="ar">v</span> = ${M.vec(-4, 3)}.`,
    },
    {
      id: 'u7a2', type: 'multi', title: 'Zwei Lösungen (a): die Bildpunkte', source: 'Buch S. 33 · Nr. 7a',
      prompt: `<p>Verschiebe das Dreieck A(1|2), B(5|2), C(3|4) mit <span class="ar">v</span> = ${M.vec(4, -3)}. Gib die Bildpunkte an.</p>`,
      items: [{ type: 'pt', label: 'A′', answer: [5, -1] }, { type: 'pt', label: 'B′', answer: [9, -1] }, { type: 'pt', label: 'C′', answer: [7, 1] }],
      explain: 'Zu jedem Punkt addierst du <span class="ar">v</span>: A′ = (1+4 | 2−3) = (5|−1) usw.',
    },
    {
      id: 'u7b', type: 'multi', title: 'Zwei Lösungen (b)', source: 'Buch S. 33 · Nr. 7b',
      prompt: `<p>Das Dreieck A(1|2), B(5|2), C(3|4) wird durch einen Pfeil auf A″B″C″ abgebildet, der <b>4 LE lang</b> und <b>parallel zur y-Achse</b> ist. Gib einen möglichen Vektor an <i>(zwei Lösungen)</i>.</p>`,
      items: [{ type: 'vec', label: '<span class="ar">v</span>', alts: [[0, 4], [0, -4]] }],
      hint: 'Parallel zur y-Achse bedeutet: Die x-Koordinate des Vektors ist 0.',
      explain: `<span class="ar">v</span> = ${M.vec(0, 4)} (nach oben) oder <span class="ar">v</span> = ${M.vec(0, -4)} (nach unten).`,
    },
  ];

  M.registerTopic({
    id: 'parallelverschiebung',
    chapter: 'Kapitel 2 · Parallelverschiebung & Vektoren',
    title: '2.2 Die Parallelverschiebung',
    summary: 'Verschiebungspfeile, Eigenschaften, Fixpunkte und Fixgeraden.',
    lessons: [
      {
        title: 'Zweimal spiegeln = einmal verschieben',
        blocks: [
          { t: 'p', html: `Statt einer Doppelachsenspiegelung geht es auch mit gleich langen parallelen Pfeilen, die jeden Punkt der Ebene in einen anderen Punkt abbilden. Für die Verschiebungspfeile schreiben wir ${ar('AA′')}, ${ar('BB′')}, ${ar('CC′')}.` },
          { t: 'merke', html: '<p>Bei einer Parallelverschiebung wird <b>jeder</b> Punkt der Zeichenebene (Urbild) durch einen <b>Verschiebungspfeil</b> in einen anderen Punkt (Bild) abgebildet.</p><p>Alle Pfeile einer Verschiebung sind <b>gleich lang</b> und <b>parallel</b>.</p>' },
          { t: 'widget', name: 'shift', title: 'Dreieck verschieben' },
        ],
      },
      {
        title: 'So verschiebt man ein Dreieck',
        blocks: [
          {
            t: 'html', html: `<ol class="clean"><li>Bestimme die Länge des Pfeils ${ar('AA′')}.</li>
            <li>Zeichne die Parallelen zu ${ar('AA′')} durch B und C und trage darauf die Länge |${ar('AA′')}| ab.</li>
            <li>So entstehen die Pfeile ${ar('BB′')} und ${ar('CC′')}. Ihre Spitzen verbindest du zum Bilddreieck.</li></ol>` },
          { t: 'p', html: 'Und dies sind die wichtigsten Eigenschaften der Parallelverschiebung:' },
          { t: 'merke', html: `<ol class="clean"><li>Die Parallelverschiebung ist eine <b>Kongruenzabbildung</b>, weil Urbild und Bild zueinander kongruent sind.</li>
            <li>Urbild und Bild haben den <b>gleichen Umlaufsinn</b>.</li>
            <li>Einander entsprechende <b>Streckenlängen</b> und <b>Winkelmaße</b> sind in Urbild und Bild gleich.</li></ol>
            <p>Wie bei allen Kongruenzabbildungen werden Parallelen wieder in Parallelen abgebildet.</p>` },
          { t: 'merke', html: '<p>Bei der Parallelverschiebung gibt es <b>keine Fixpunkte</b>, weil alle Punkte der Zeichenebene verschoben werden. Darum kann es auch <b>keine Fixpunktgerade</b> geben.</p><p>Aber <b>Fixgeraden</b> sind möglich: Sie liegen <b>parallel zu den Verschiebungspfeilen</b>.</p>' },
          { t: 'ex', ex: { id: 'q1', type: 'choice', prompt: '<p>Ein Dreieck wird verschoben. Wie ändert sich sein <b>Umfang</b>?</p>', options: ['Er wird größer.', 'Er bleibt gleich.', 'Er wird kleiner.'], answer: 1, explain: 'Die Parallelverschiebung ist längentreu – alle Seitenlängen bleiben gleich.' } },
        ],
      },
    ],
    exercises,
  });
})();
