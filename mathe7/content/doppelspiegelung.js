/* Kapitel 2 · Achsenspiegelung an zwei parallelen Geraden (nach deinem Heft vom 12.11.) */
(function () {
  const M = window.MATHE;
  const { rnd, fmt } = M;

  const exercises = [
    {
      id: 'laenge', group: 'Verstehen', type: 'choice', title: 'Länge des Verschiebungspfeils',
      prompt: '<p>Zwei parallele Spiegelachsen haben den Abstand <i>d</i>. Wie lang ist der Pfeil der entstehenden Parallelverschiebung?</p>',
      options: ['d', '2 · d', 'd / 2', 'd + 2'], answer: 1,
      explain: 'Jeder Punkt wird zweimal gespiegelt und dabei insgesamt um 2 · d verschoben: |v| = 2 · d.',
    },
    {
      id: 'umlauf', type: 'choice', title: 'Umlaufsinn',
      prompt: '<p>Ein Dreieck ABC wird an zwei parallelen Geraden nacheinander gespiegelt. Wie ist der Umlaufsinn des Bilddreiecks A″B″C″?</p>',
      options: ['Er ist <b>gleich</b> wie bei ABC.', 'Er ist <b>entgegengesetzt</b> wie bei ABC.', 'Das hängt vom Abstand der Achsen ab.'], answer: 0,
      explain: 'Eine Achsenspiegelung kehrt den Umlaufsinn um, zwei Spiegelungen kehren ihn zweimal um – am Ende ist er wieder gleich.',
    },
    {
      id: 'abstand', type: 'num', title: 'Abstand → Pfeillänge', label: '|v|', unit: 'cm', answer: 7,
      prompt: '<p>Die beiden Spiegelachsen haben einen Abstand von <b>3,5 cm</b>. Wie lang ist der Verschiebungspfeil?</p>',
      explain: '|v| = 2 · 3,5 cm = 7 cm',
    },
    {
      id: 'eigenschaften', type: 'choice', title: 'Eigenschaften der Parallelverschiebung',
      prompt: '<p>Welche Eigenschaften hat die Parallelverschiebung? <i>(Mehrere Antworten möglich)</i></p>',
      options: ['längentreu', 'winkeltreu', 'geradentreu', 'kreistreu', 'parallelentreu', 'sie hat Fixpunkte'],
      answer: [0, 1, 2, 3, 4],
      explain: 'Die Parallelverschiebung ist eine <b>Kongruenzabbildung</b>. Sie hat keine Fixpunkte, weil alle Punkte verschoben werden.',
    },
    {
      id: 'gen-spiegel', group: 'Rechnen', type: 'gen', title: 'Doppelspiegelung berechnen',
      make() {
        const a = rnd(1, 6), d = rnd(1, 5), b = a + d, px = rnd(-2, 6), py = rnd(-3, 5);
        const p1 = 2 * a - px, p2 = 2 * b - p1;
        return {
          prompt: `<p>Der Punkt <b>P(${fmt(px)}|${fmt(py)})</b> wird zuerst an der senkrechten Geraden <b>s₁: x = ${a}</b>, dann an <b>s₂: x = ${b}</b> gespiegelt.</p>`,
          type: 'multi',
          items: [
            { type: 'pt', label: 'P′', answer: [p1, py] },
            { type: 'pt', label: 'P″', answer: [p2, py] },
            { type: 'num', label: 'Länge des Verschiebungspfeils |v|', answer: 2 * d },
          ],
          board: { xmin: -2, xmax: 16, ymin: -4, ymax: 6, cell: 24, shapes: [{ kind: 'vline', x: a, color: 'teal', name: 's₁' }, { kind: 'vline', x: b, color: 'teal', name: 's₂' }, { kind: 'pt', at: [px, py], name: 'P', color: 'gray' }] },
          hint: 'Spiegeln an x = c: Der Punkt P an der Stelle x landet bei 2·c − x. Der Abstand der Achsen ist d = ' + d + '.',
          explain: `P′: x = 2·${a} − ${fmt(px)} = ${fmt(p1)}. P″: x = 2·${b} − ${fmt(p1)} = ${fmt(p2)}. Probe: P″ = P + ${2 * d} nach rechts, |v| = 2·${d} = ${2 * d}.`,
        };
      },
    },
  ];

  M.registerTopic({
    id: 'doppelspiegelung',
    chapter: 'Kapitel 2 · Parallelverschiebung & Vektoren',
    title: '2.1 Achsenspiegelung an zwei parallelen Geraden',
    summary: 'Zwei Spiegelungen hintereinander ergeben eine Verschiebung – und führen zum Begriff „Vektor“.',
    lessons: [
      {
        title: 'Doppelspiegelung = Verschiebung',
        blocks: [
          { t: 'p', html: 'Das Dreieck ABC wird durch eine <b>Doppelachsenspiegelung</b> an zwei zueinander parallelen Geraden s₁ und s₂ auf das Dreieck A″B″C″ abgebildet.' },
          { t: 'widget', name: 'doubleReflect', title: 'Doppelspiegelung ausprobieren' },
          { t: 'p', html: 'Das Dreieck ABC und das Dreieck A″B″C″ haben den <span class="hl-b">gleichen Umlaufsinn</span> (= Drehsinn). Man erhält das Dreieck A″B″C″ auch durch eine <span class="hl-o">Verschiebung</span> des Dreiecks ABC.' },
          { t: 'p', html: `Da die Strecken ${M.ar('AA″')}, ${M.ar('BB″')} und ${M.ar('CC″')} parallel zueinander und gleich lang sind, spricht man von einer <span class="hl-o">Parallelverschiebung</span>.` },
        ],
      },
      {
        title: 'Pfeile und Vektoren',
        blocks: [
          { t: 'p', html: 'Die Verschiebung wird durch <b>Pfeile</b> festgelegt, die parallel und gleich lang sind. Man nennt diese Pfeile <span class="hl-o">Vektoren</span>.' },
          { t: 'merke', html: '<p>Vektoren sind also die Menge aller <b>gleich langen</b> und <b>gleich orientierten</b> Pfeile.</p>' },
          { t: 'p', html: `Vektoren werden entweder mit Kleinbuchstaben (z. B. <span class="ar">a</span>, <span class="ar">b</span>, <span class="ar">c</span>, …) oder mit ihrem Anfangs- und Endpunkt bezeichnet (z. B. ${M.ar('AA″')}). Der Anfang heißt <b>Fuß</b>, das Ende <b>Spitze</b>.` },
          { t: 'tip', html: 'Die Länge des Vektors <span class="ar">v</span> bei einer Parallelverschiebung ist immer <b>doppelt so lang wie der Abstand</b> der beiden parallelen Spiegelachsen: |<span class="ar">v</span>| = 2 · d.' },
          { t: 'p', html: 'Abbildungsvorschrift: &nbsp; △ABC &nbsp;<span style="font-size:1.4em">⟶</span><sup><span class="ar">v</span></sup>&nbsp; △A″B″C″' },
          { t: 'merke', html: '<p><b>Eigenschaften der Parallelverschiebung:</b></p><ul class="clean"><li>längentreu</li><li>winkeltreu</li><li>geradentreu</li><li>kreistreu</li><li>parallelentreu</li></ul><p>⇒ Die Parallelverschiebung ist eine <span class="hl-o">Kongruenzabbildung</span>.</p>' },
          { t: 'ex', ex: { id: 'q1', type: 'num', prompt: '<p>Abstand der Achsen: 4 cm. Wie lang ist der Verschiebungspfeil?</p>', label: '|v|', unit: 'cm', answer: 8, explain: '2 · 4 cm = 8 cm' } },
        ],
      },
    ],
    exercises,
  });
})();
