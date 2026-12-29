/* Oberfläche: Startseite, Themenseite (Lernen / Üben), Routing über #hash */
(function () {
  const M = window.MATHE;
  const root = document.getElementById('app');
  const crumb = document.getElementById('crumb');

  /* ---------- Fortschritt ---------- */
  const exId = (t, e) => `${t.id}/${e.id}`;
  function topicProgress(t) {
    const ex = t.exercises || [];
    const done = ex.filter((e) => (M.progress.get(exId(t, e)) || {}).done).length;
    return { done, total: ex.length, pct: ex.length ? Math.round(100 * done / ex.length) : 0 };
  }
  function totalProgress() {
    let done = 0, total = 0;
    M.topics.forEach((t) => { const p = topicProgress(t); done += p.done; total += p.total; });
    return { done, total, pct: total ? Math.round(100 * done / total) : 0 };
  }

  /* ---------- Lektion-Blöcke ---------- */
  function renderBlocks(host, blocks, topic) {
    blocks.forEach((b) => {
      const d = document.createElement('div');
      switch (b.t) {
        case 'p': d.innerHTML = `<p>${b.html}</p>`; break;
        case 'h': d.innerHTML = `<h3>${b.text}</h3>`; break;
        case 'html': d.innerHTML = b.html; break;
        case 'merke': d.className = 'merke'; d.innerHTML = `<div class="merke-tag">M</div><div>${b.html}</div>`; break;
        case 'bsp': d.className = 'bsp'; d.innerHTML = `<div><p><b>${b.title || 'Beispiel'}</b></p>${b.html}</div>`; break;
        case 'tip': d.className = 'tip'; d.innerHTML = `<div>💡 ${b.html}</div>`; break;
        case 'widget': {
          d.className = 'widget';
          d.innerHTML = `<div class="widget-title">🔧 ${b.title || 'Zum Ausprobieren'}</div><div class="widget-body"></div>`;
          const fn = M.widgets[b.name];
          if (fn) fn(d.querySelector('.widget-body'), b.cfg || {});
          else d.querySelector('.widget-body').textContent = 'Widget nicht gefunden: ' + b.name;
          break;
        }
        case 'ex': // kleine Verständnisfrage mitten in der Lektion (zählt nicht zum Fortschritt)
          d.innerHTML = '';
          M.renderExercise(d, Object.assign({ title: 'Kurz testen' }, b.ex), { id: `${topic.id}/quiz/${b.ex.id || 'q'}` });
          break;
        default: d.textContent = 'Unbekannter Block: ' + b.t;
      }
      host.append(d);
    });
  }

  /* ---------- Seiten ---------- */
  function home() {
    crumb.textContent = '';
    const tp = totalProgress();
    let html = `<section class="hero"><h1>Mathe · Klasse 7</h1><p>Erst verstehen, dann üben – Schritt für Schritt.</p>
      <div class="bar"><i style="width:${tp.pct}%"></i></div><small>${tp.done} von ${tp.total} Aufgaben gelöst</small></section>`;
    let last = null;
    M.topics.forEach((t) => {
      if (t.chapter !== last) { html += `<h2 class="chapter">${t.chapter}</h2>`; last = t.chapter; }
      const p = topicProgress(t);
      html += `<div class="topic-card"><h3>${t.title}</h3><p>${t.summary || ''}</p>
        <div class="row"><a class="btn" href="#${t.id}">📖 Lernen</a><a class="btn alt" href="#${t.id}-ueben">✏️ Üben</a>
        <div class="bar" title="${p.done}/${p.total}"><i style="width:${p.pct}%"></i></div><small>${p.done}/${p.total}</small></div></div>`;
    });
    if ((M.exams || []).length) {
      html += `<h2 class="chapter">Zum Ausdrucken</h2><div class="topic-card"><h3>📄 Schulaufgaben</h3><p>Übungs-Schulaufgaben (45 Minuten, 30 BE) als PDF – mit Lösungen zum Kontrollieren.</p><div class="row"><a class="btn" href="#schulaufgaben">Schulaufgaben öffnen</a></div></div>`;
    }
    html += '<div class="footer-actions"><button class="btn ghost" id="reset" type="button">Fortschritt zurücksetzen</button></div>';
    root.innerHTML = html;
    const rb = document.getElementById('reset'); let armed = false;
    rb.onclick = () => {
      if (!armed) { armed = true; rb.textContent = 'Wirklich alles löschen? Nochmal tippen'; setTimeout(() => { armed = false; rb.textContent = 'Fortschritt zurücksetzen'; }, 3500); return; }
      M.progress.reset(); home();
    };
  }

  function topicPage(t, practice) {
    crumb.textContent = t.title;
    const idx = M.topics.indexOf(t), next = M.topics[idx + 1], prev = M.topics[idx - 1];
    root.innerHTML = `<h1 style="margin-bottom:.3em">${t.title}</h1>
      <nav class="tabs"><a href="#${t.id}" class="${practice ? '' : 'on'}">📖 Lernen</a><a href="#${t.id}-ueben" class="${practice ? 'on' : ''}">✏️ Üben</a></nav>
      <div id="content"></div>`;
    const c = document.getElementById('content');
    if (!practice) {
      (t.lessons || []).forEach((l) => {
        const sec = document.createElement('section'); sec.className = 'lesson';
        sec.innerHTML = `<h2>${l.title}</h2>`;
        renderBlocks(sec, l.blocks, t);
        c.append(sec);
      });
      c.insertAdjacentHTML('beforeend', `<div style="text-align:center"><a class="btn green" href="#${t.id}-ueben">Jetzt üben →</a></div>`);
    } else {
      const bar = document.createElement('div');
      const upd = () => { const p = topicProgress(t); bar.innerHTML = `<div class="bar" style="background:var(--line)"><i style="width:${p.pct}%;background:var(--green)"></i></div><p class="widget-note">${p.done} von ${p.total} gelöst</p>`; };
      c.append(bar); upd();
      let lastGroup = null;
      (t.exercises || []).forEach((e) => {
        if (e.group && e.group !== lastGroup) { c.insertAdjacentHTML('beforeend', `<h2 class="group-title">${e.group}</h2>`); lastGroup = e.group; }
        const h = document.createElement('div');
        c.append(h);
        M.renderExercise(h, e, { id: exId(t, e), onSolved: upd });
      });
      if (!(t.exercises || []).length) c.insertAdjacentHTML('beforeend', '<p>Zu diesem Thema gibt es noch keine Aufgaben.</p>');
    }
    const nav = document.createElement('div');
    nav.style.cssText = 'display:flex;justify-content:space-between;gap:10px;margin-top:26px';
    nav.innerHTML = `${prev ? `<a class="btn ghost" href="#${prev.id}">← ${prev.title}</a>` : '<span></span>'}${next ? `<a class="btn ghost" href="#${next.id}">${next.title} →</a>` : ''}`;
    c.append(nav);
  }

  function examsPage() {
    crumb.textContent = 'Schulaufgaben';
    const ex = M.exams || [];
    const sols = [...new Map(ex.map((e) => [e.solution, e])).values()];
    root.innerHTML = `<h1 style="margin-bottom:.3em">📄 Schulaufgaben</h1>
      <p>Wähle eine Schulaufgabe aus. Das PDF öffnet sich in einem neuen Tab. Zum Ausdrucken nutzt du dort die Druckfunktion des Browsers (am iPad: <b>Teilen → Drucken</b>). <b>BE</b> = Bewertungseinheiten (Punkte).</p>
      ${ex.map((e) => `<div class="topic-card"><h3>${e.title}</h3><p>4 Seiten · 45 Minuten · 30 BE · Zehnerpotenzen, Parallelverschiebung, Vektoren</p><a class="btn" href="${e.file}" target="_blank" rel="noopener">📄 Aufgaben öffnen / drucken</a></div>`).join('')}
      <h2 class="chapter">Lösungen</h2>
      <div class="topic-card" id="solbox"><p>Erst selbst lösen, dann kontrollieren! Die Lösungen sind ausgeblendet.</p><button class="btn ghost" id="showsol" type="button">Lösungen einblenden</button></div>`;
    document.getElementById('showsol').onclick = () => {
      document.getElementById('solbox').innerHTML = sols.map((e) => `<p><a class="btn alt" href="${e.solution}" target="_blank" rel="noopener">✅ ${e.solutionLabel} (PDF)</a></p>`).join('');
    };
    root.insertAdjacentHTML('beforeend', '<p style="margin-top:20px"><a class="btn ghost" href="#home">← Zur Startseite</a></p>');
  }

  function route() {
    const h = decodeURIComponent(location.hash.replace(/^#/, ''));
    window.scrollTo(0, 0);
    if (!h || h === 'home') return home();
    if (h === 'schulaufgaben') return examsPage();
    const practice = h.endsWith('-ueben');
    const id = practice ? h.slice(0, -6) : h;
    const t = M.topics.find((x) => x.id === id);
    if (!t) return home();
    topicPage(t, practice);
  }
  window.addEventListener('hashchange', route);
  route();
})();
