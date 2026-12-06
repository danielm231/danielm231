// Erzeugt tests.html und loesungen.html (zum Ausdrucken, A4)
const fs=require('fs'),path=require('path');
const sh=(a,seed)=>{a=a.slice();let s=seed;const r=()=>(s=(s*9301+49297)%233280)/233280;for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const L='ABCDEFGH';
const box=(x,sol)=>`<span class="box ${sol?'s':''}">${sol?x:''}</span>`;
// Bausteine
const mc=(q,opts,ans)=>sol=>`<p class="q">${q}</p>`+opts.map((o,i)=>`<div class="o">${sol&&i===ans?'<span class="chk">☒</span>':'☐'} ${o}</div>`).join('');
const lines=(q,n,ans)=>sol=>`<p class="q">${q}</p>`+(sol?`<p class="ans">${ans}</p>`:'')+(sol?'':Array(n).fill('<div class="ln"></div>').join(''));
const tf=(items)=>sol=>items.map(([t,a])=>`<div class="tf"><span>${t}</span><span class="tfb">${sol&&a?'<b class="chk">☒</b>':'☐'} richtig&nbsp;&nbsp;${sol&&!a?'<b class="chk">☒</b>':'☐'} falsch</span></div>`).join('');
const match=(q,pairs,seed)=>{const rights=sh(pairs.map(p=>p[1]),seed);return sol=>`<p class="q">${q}</p><div class="two"><div>${pairs.map(p=>`<div class="m">${box(sol?L[rights.indexOf(p[1])]:'',sol)} ${p[0]}</div>`).join('')}</div><div>${rights.map((r,i)=>`<div class="m"><b>${L[i]}</b> ${r}</div>`).join('')}</div></div>`;};
const order=(q,items,seed)=>{const sh2=sh(items.map((t,i)=>[t,i+1]),seed);return sol=>`<p class="q">${q}</p>`+sh2.map(([t,n])=>`<div class="m">${box(sol?n:'',sol)} ${t}</div>`).join('');};
const fill=(q,text,words,seed)=>sol=>{let i=0;const t=text.replace(/\{(.+?)\}/g,(m,w)=>sol?`<u class="ans">${w}</u>`:'<span class="gap"></span>');return `<p class="q">${q}</p><div class="bank">${sh(words,seed).join(' &nbsp;•&nbsp; ')}</div><p class="ft">${t}</p>`;};
const table=(q,rows,head,seed)=>sol=>`<p class="q">${q}</p><table><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr><td>${r[0]}</td><td class="w">${sol?`<span class="ans">${r[1]}</span>`:''}</td></tr>`).join('')}</table>`;

const TESTS=[
{name:'Test A',sub:'Zustandsformen des Wassers & Wasserkreislauf',tasks:[
 {pts:3,h:mc2()},
 {pts:4,h:match('Verbinde: Schreibe den passenden Buchstaben in das Kästchen.',[['Schmelzen','fest → flüssig'],['Gefrieren','flüssig → fest'],['Verdampfen','flüssig → gasförmig'],['Kondensieren','gasförmig → flüssig']],3)},
 {pts:3,h:fill('Setze die Wörter aus dem Kasten ein.','Wasser ist {fest}, wenn es 0 °C oder kälter ist. Wir nennen es dann {Eis}. Ab 100 °C wird Wasser zu {Wasserdampf}.',['fest','Eis','Wasserdampf'],5)},
 {pts:3,h:match('Welche Beschreibung der Teilchen passt zu welchem Zustand?',[['fest','Teilchen sitzen eng und geordnet wie in einem Gitter'],['flüssig','Teilchen liegen nah beieinander und sind beweglich'],['gasförmig','Teilchen sind weit auseinander und fliegen frei umher']],9)},
 {pts:5,h:order('Der Wasserkreislauf: Nummeriere die Sätze von 1 bis 5.',['Sonne erhitzt das Wasser, es verdunstet und steigt als Wasserdampf auf','Im Himmel kühlt der Wasserdampf ab, es entstehen kleine Wassertropfen','Aus den Tropfen entstehen immer mehr Wolken','Die Wolken werden schwer, es entsteht Niederschlag (Regen, Schnee, Hagel)','Das Wasser fällt auf die Erde oder in ein Gewässer, der Kreislauf beginnt neu'],11)},
 {pts:2,h:lines('Warum entstehen im Himmel kleine Wassertropfen?',2,'Im Himmel ist es kälter, deshalb kühlt der Wasserdampf ab (und kondensiert zu Tropfen).')}
]},
{name:'Test B',sub:'Niederschlagsarten & Virtuelles Wasser',tasks:[
 {pts:6,h:table('Welchen Aggregatzustand hat der Niederschlag? Schreibe fest, flüssig oder gasförmig.',[['Nebel','gasförmig'],['Tau','flüssig'],['Regen','flüssig'],['Schnee','fest'],['Hagel','fest'],['Raureif','fest']],['Niederschlag','Aggregatzustand'])},
 {pts:2,h:lines('Wie entsteht Tau? Schreibe einen Satz.',2,'Die Luft kühlt über Nacht ab, die Wasserteilchen verdichten sich und setzen sich als Tröpfchen auf Gräsern und Blättern ab.')},
 {pts:2,h:lines('Wie entsteht Schnee? Schreibe einen Satz.',2,'Eine Wolke gelangt in sehr kalte Luftschichten, die Wasserteilchen gefrieren zu Eiskristallen, die herabfallen.')},
 {pts:5,h:tf([['Hagelkörner werden größer, je länger sie fallen.',true],['Raureif entsteht, wenn es nachts sehr warm ist.',false],['Regentropfen werden in der Wolke größer und schwerer.',true],['Schnee besteht aus Eiskristallen.',true],['Tau ist fest.',false]])},
 {pts:2,h:fill('Virtuelles Wasser: Setze die Wörter ein.','Virtuelles Wasser ist die gesamte {Menge} an Wasser, die für die {Herstellung} eines Produkts gebraucht wird.',['Herstellung','Menge','Farbe'],4)},
 {pts:4,h:match('Benutzen wir das Wasser direkt oder indirekt? Verbinde.',[['Duschen','direkt'],['Zähneputzen','direkt'],['Kleidung herstellen','indirekt'],['Lebensmittel anbauen','indirekt']],6)},
 {pts:2,h:lines('Ein Glas Milch braucht 170 l (Futter) + 16 l (Trinkwasser) + 14 l (Melken, Maschinen reinigen). Wie viel Wasser ist das insgesamt?',1,'170 + 16 + 14 = 200 Liter')}
]},
{name:'Test C',sub:'Grundwasser, Kläranlage & Wasser sparen',tasks:[
 {pts:4,h:match('Ordne die Gefahr der Ursache zu.',[['Wilde Müllkippen','Sickerwasser löst Schadstoffe aus dem Abfall'],['Sand- und Kiesabbau','Schützende Bodenschichten werden abgetragen'],['Zu viel Dünger','Versickert im Boden und verschmutzt das Grundwasser'],['Abwasserkanäle','Undichte Rohre unter den Straßen']],8)},
 {pts:3,h:lines('Nenne drei Stoffe von der Straße, die der Regen ins Grundwasser spülen kann.',2,'z. B. Reifenabrieb, Öl, Benzin (auch Autoabgase)')},
 {pts:2,h:mc('Wohin gehören Lacke, Farben und Lösungsmittel?',['in den Abfluss','in die Toilette','zum Sondermüll'],2)},
 {pts:6,h:order('Die Kläranlage: Nummeriere die Stationen von 1 bis 6.',['Rechen','Sandfang','Vorklärbecken','Belebungsbecken','Nachklärbecken','Einleitung in ein Gewässer'],14)},
 {pts:4,h:table('Was passiert an der Station? Schreibe einen Satz.',[['Rechen','Feste Abfälle werden mit Metallstäben herausgeholt.'],['Sandfang','Schwere Stoffe wie Sand und Split sinken zu Boden.'],['Belebungsbecken','Bakterien und kleine Tierchen nehmen den Schmutz aus dem Wasser auf.'],['Faulturm','Aus dem Faulschlamm wird Biogas gewonnen.']],['Station','Was passiert hier?'],0)},
 {pts:3,h:lines('Nenne drei Tipps, wie man Wasser sparen kann.',3,'z. B. Wasser beim Zähneputzen nicht laufen lassen; duschen statt baden; Hahn gut zudrehen; beim Spülen den Stöpsel benutzen; Spülmaschine ganz befüllen')},
 {pts:1,h:mc('Ist das geklärte Wasser zum Trinken geeignet?',['Ja','Nein'],1)}
]}
];
function mc2(){return sol=>[mc('Bei welcher Temperatur gefriert Wasser?',['0 °C','50 °C','100 °C'],0),mc('Ab wie viel °C wird Wasser zu Wasserdampf (Siedepunkt)?',['0 °C','100 °C','37 °C'],1),mc('Wie nennt man es, wenn Eis zu Wasser wird?',['Gefrieren','Kondensieren','Schmelzen'],2)].map(f=>f(sol)).join('');}
const css=`@page{size:A4;margin:14mm 16mm}*{box-sizing:border-box}body{font:12pt/1.35 "Segoe UI",Arial,sans-serif;color:#000;margin:0}
.page{page-break-after:always;break-after:page}.page:last-child{page-break-after:auto}
h1{font-size:19pt;margin:0 0 2mm;border-bottom:2px solid #000;padding-bottom:2mm}h1 small{font-size:11pt;font-weight:400;display:block;margin-top:1mm}
.hd{display:flex;gap:10mm;margin:3mm 0 5mm;font-size:11pt}.hd span{flex:1;border-bottom:1px solid #000;padding-bottom:1mm}.hd .p{flex:0 0 32mm}
.task{margin-bottom:4.5mm;break-inside:avoid}.th{font-weight:700;display:flex;justify-content:space-between;background:#e8e8e8;padding:1mm 2mm}
.q{margin:1.5mm 0 1mm}.o{margin-left:4mm;margin-bottom:.5mm}.ln{border-bottom:1px solid #444;height:8mm}.ans{color:#b00000;font-weight:600}
.box{display:inline-block;width:8mm;height:7mm;border:1.5px solid #000;text-align:center;vertical-align:middle;margin-right:2mm;line-height:6mm}.box.s{color:#b00000;font-weight:700}
.chk{color:#b00000;font-weight:700}.m{margin:1.4mm 0;display:flex;align-items:flex-start}.m b{margin-right:2.5mm}.two{display:grid;grid-template-columns:1fr 1.25fr;gap:6mm}
.tf{display:flex;justify-content:space-between;gap:4mm;border-bottom:1px dotted #888;padding:1.2mm 0}.tfb{white-space:nowrap}
table{width:100%;border-collapse:collapse}th,td{border:1.5px solid #000;padding:2mm 3mm;text-align:left}td.w{height:9mm}
.bank{border:1.5px dashed #000;padding:1.5mm 3mm;margin:1.5mm 0 2.5mm;text-align:center;font-weight:600}.ft{line-height:2}.gap{display:inline-block;min-width:32mm;border-bottom:1px solid #000}
.ns{margin-top:3mm;font-size:10pt;text-align:center}.ns th,.ns td{padding:1.2mm 1mm;text-align:center}.ns th{background:#e8e8e8}.nt{margin-top:4mm;font-size:10.5pt}.sc{margin-top:4mm;text-align:right;font-weight:700}.red{color:#b00000}
`;
const G=[[1,.9],[2,.75],[3,.6],[4,.45],[5,.25],[6,0]];
const scale=tot=>{const mins=G.map(([n,p])=>Math.ceil(p*tot-1e-9));return `<table class="ns"><tr><th>Note</th>${G.map(g=>`<th>${g[0]}</th>`).join('')}</tr><tr><td>Punkte</td>${G.map(([n],i)=>`<td>${i===0?tot+' – '+mins[0]:i===5?(mins[4]-1)+' – 0':(mins[i-1]-1)+' – '+mins[i]}</td>`).join('')}</tr></table><div class="nt">Note: ________ &nbsp;&nbsp;&nbsp; Unterschrift Eltern: ____________________</div>`;};
const render=(sol)=>`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Wasser – ${sol?'Lösungen':'Tests'} (HSU 4. Klasse)</title><style>${css}</style></head><body>`+
TESTS.map(t=>{const tot=t.tasks.reduce((s,x)=>s+x.pts,0);return `<section class="page"><h1>${t.name}${sol?' – <span class="red">LÖSUNG</span>':''}<small>Thema Wasser (HSU 4. Klasse): ${t.sub}</small></h1>
${sol?'':'<div class="hd"><span>Name:</span><span>Datum:</span><span class="p">Punkte: &nbsp;&nbsp;&nbsp;/ '+tot+'</span></div>'}
${t.tasks.map((x,i)=>`<div class="task"><div class="th"><span>Aufgabe ${i+1}</span><span>${x.pts} P.</span></div>${x.h(sol)}</div>`).join('')}
<div class="sc">${sol?'Gesamt: '+tot+' Punkte':'Viel Erfolg! 💧'}</div>${scale(tot)}</section>`;}).join('')+`</body></html>`;
const out=path.join(__dirname);
fs.writeFileSync(path.join(out,'tests.html'),render(false));
fs.writeFileSync(path.join(out,'loesungen.html'),render(true));
console.log(TESTS.map(t=>t.name+': '+t.tasks.reduce((s,x)=>s+x.pts,0)+' P.').join(' | '));
