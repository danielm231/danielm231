# Mathe 7 – Lern- und Übungs-App

Reine HTML/JS-App ohne Build. Einfach `index.html` im Browser öffnen (oder den Ordner auf einen beliebigen Webspace legen).
Fortschritt wird im Browser (localStorage) gespeichert.

## Neues Thema hinzufügen

1. Neue Datei `content/mein-thema.js` anlegen (am besten eine bestehende kopieren).
2. In `index.html` eine Zeile ergänzen: `<script src="content/mein-thema.js"></script>`
   (Reihenfolge der Zeilen = Reihenfolge in der App).

```js
MATHE.registerTopic({
  id: 'mein-thema',               // nur a-z, 0-9, Bindestrich; darf nicht auf "-ueben" enden
  chapter: 'Kapitel 3 · Titel',   // gleiche Texte werden auf der Startseite gruppiert
  title: '3.1 Mein Thema',
  summary: 'Kurzbeschreibung',
  lessons: [{ title: 'Abschnitt', blocks: [ /* siehe unten */ ] }],
  exercises: [ /* siehe unten */ ],
});
```

### Lektion-Blöcke (`blocks`)
| Block | Beispiel |
|---|---|
| Text | `{ t:'p', html:'Text mit <b>fett</b>' }` |
| Überschrift | `{ t:'h', text:'Titel' }` |
| Merkkasten (rot, „M“) | `{ t:'merke', html:'…' }` |
| Beispiel / Tipp | `{ t:'bsp', title:'Beispiel', html:'…' }`, `{ t:'tip', html:'…' }` |
| Interaktives Widget | `{ t:'widget', name:'board', title:'…', cfg:{…} }` |
| Kleine Testfrage | `{ t:'ex', ex:{ id:'q1', type:'num', … } }` |

Widgets: `board` (freies Zeichenfeld mit „Spitze − Fuß“-Rechnung), `repr`, `shift`, `doubleReflect`, `powers`, `sci`.
Eigene: `MATHE.registerWidget('name', (host, cfg) => {…})` in `js/widgets.js`.

Schreibhilfen: `M.vec(3,2)` Spaltenvektor, `M.ar('AB')` Pfeil über AB, `M.pair(x,y)` → (x|y), `M.fmt(2.5)` → 2,5.

### Aufgaben (`exercises`)
Jede Aufgabe: `id` (eindeutig im Thema), `title`, optional `group` (Zwischenüberschrift), `source` („Buch S. 33 · Nr. 3“), `prompt` (HTML), `hint`, `explain`, optional `board` (Hilfsbild).

```js
{ id:'a1', type:'num',   prompt:'…', answer: 5, unit:'cm' }
{ id:'a2', type:'vec',   prompt:'…', label: M.ar('AB'), answer:[4,2] }
{ id:'a3', type:'pt',    prompt:'…', label:'A′', answer:[1,1] }
{ id:'a4', type:'multi', prompt:'…', items:[ {type:'pt',label:'B′',answer:[2,3]}, {type:'num',label:'x',answer:4, pre:'a)'} ] }
{ id:'a5', type:'choice',prompt:'…', options:['…','…'], answer:1 }      // answer:[0,2] = Mehrfachauswahl
{ id:'a6', type:'draw',  prompt:'…', board:{xmin:-5,xmax:5,ymin:-5,ymax:5, snap:0.5},
  task:{ kind:'vector', coords:[3,2], foot:[1,1] } }                    // foot optional, 'origin' möglich
  // kind:'vectors' {coords, count, origin:true} · kind:'points' {targets:[[x,y],…], names:[…]}
{ id:'a7', type:'gen',   make(){ return { type:'num', prompt:'…', answer:… }; } }  // Zufallsaufgabe
```
Bei `vec`/`pt`/`num` kann `alts:[[…],[…]]` mehrere richtige Lösungen erlauben. Eingaben mit Komma, Punkt, Minus oder Bruch (1/2) werden erkannt.

## Dateien
- `js/core.js` – Registrierung, Fortschritt, Zahlen-/HTML-Helfer
- `js/board.js` – Koordinatensystem (Pfeile ziehen, Punkte setzen)
- `js/widgets.js` – Lern-Widgets
- `js/exercises.js` – Aufgaben-Engine
- `js/app.js`, `css/style.css` – Oberfläche
- `content/*.js` – alle Lerninhalte und Aufgaben
