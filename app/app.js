/* SolarDesk – demo di web app (PWA) per manutenzione e monitoraggio impianti fotovoltaici.
   Tutto gira nel browser: i dati stanno in localStorage e le schede aperte si sincronizzano
   tra loro (BroadcastChannel), così si può mostrare "admin" e "tecnico" affiancati.
   Nella versione reale: server + database + Web Push, e i permessi controllati lato server. */
(function () {
  'use strict';

  const KEY = 'solardesk-demo';
  const SESSION = 'solardesk-session';
  const $app = document.getElementById('app');
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel('solardesk') : null;

  // ---------- Store ----------
  let db = load();
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY));
      if (raw && raw.version === SEED().version) return raw;
    } catch (e) { /* dati corrotti o storage non disponibile */ }
    const fresh = SEED();
    fresh.eventi = [];
    persist(fresh);
    return fresh;
  }
  function persist(data) { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }
  function save() {
    persist(db);
    if (channel) channel.postMessage('sync');
    afterChange();
  }
  function reloadFromStorage() {
    try { const raw = JSON.parse(localStorage.getItem(KEY)); if (raw) db = raw; } catch (e) {}
    afterChange();
  }
  if (channel) channel.onmessage = reloadFromStorage;
  window.addEventListener('storage', (e) => { if (e.key === KEY) reloadFromStorage(); });

  const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const byId = (list, id) => db[list].find((x) => x.id === id);

  // ---------- Sessione (per scheda, così admin e tecnico possono stare in due schede) ----------
  function session() { try { return JSON.parse(sessionStorage.getItem(SESSION)); } catch (e) { return null; } }
  function setSession(s) {
    try { s ? sessionStorage.setItem(SESSION, JSON.stringify(s)) : sessionStorage.removeItem(SESSION); } catch (e) {}
    seen = snapshotSeen();
  }

  // ---------- Notifiche ----------
  let seen = snapshotSeen();
  function snapshotSeen() {
    return { notifiche: new Set(db.notifiche.map((n) => n.id)), eventi: new Set((db.eventi || []).map((e) => e.id)) };
  }
  function afterChange() {
    const s = session();
    if (s && s.role === 'tech') {
      db.notifiche.forEach((n) => {
        if (seen.notifiche.has(n.id)) return;
        seen.notifiche.add(n.id);
        if (n.tecnicoId === s.id || n.tecnicoId === 'all') {
          systemNotify(n.titolo, n.testo, '#/tech/notifiche');
          toast(n.titolo, n.testo);
        }
      });
    } else if (s && s.role === 'admin') {
      (db.eventi || []).forEach((e) => {
        if (seen.eventi.has(e.id)) return;
        seen.eventi.add(e.id);
        if (e.daTecnico) { toast('Aggiornamento dal campo', e.testo); systemNotify('Aggiornamento dal campo', e.testo, '#/admin'); }
      });
    }
    seen = snapshotSeen();
    render();
  }

  function systemNotify(title, body, url) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const opts = { body, icon: 'icon-192.png', badge: 'icon-192.png', tag: uid('n'), data: { url }, vibrate: [120, 60, 120] };
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then((r) => r.showNotification(title, opts)).catch(() => fallback());
    } else fallback();
    function fallback() { try { new Notification(title, opts); } catch (e) {} }
  }

  function toast(title, text) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<b>${esc(title)}</b>${text ? `<span class="small">${esc(text)}</span>` : ''}`;
    document.getElementById('toasts').appendChild(el);
    setTimeout(() => el.remove(), 4500);
  }

  function notifyTech(tecnicoId, titolo, testo, tipo) {
    db.notifiche.unshift({ id: uid('m'), tecnicoId, titolo, testo, ora: new Date().toISOString(), letta: false, tipo });
  }
  function logEvent(testo, daTecnico) {
    db.eventi = db.eventi || [];
    db.eventi.unshift({ id: uid('e'), testo, ora: new Date().toISOString(), daTecnico: !!daTecnico });
    db.eventi = db.eventi.slice(0, 30);
  }

  // ---------- Utilità ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  const nf = (n, d = 0) => Number(n).toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });
  const time = (iso) => new Date(iso).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  function day(iso) {
    const a = new Date(iso); a.setHours(0, 0, 0, 0);
    const b = new Date(); b.setHours(0, 0, 0, 0);
    const diff = Math.round((a - b) / 864e5);
    if (diff === 0) return 'Oggi';
    if (diff === 1) return 'Domani';
    if (diff === -1) return 'Ieri';
    return new Date(iso).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' });
  }
  const when = (iso) => `${day(iso)}, ${time(iso)}`;
  const initials = (n) => n.split(' ').map((p) => p[0]).join('').slice(0, 2);
  const statoImpianto = { ok: ['ok', 'In funzione'], warning: ['warn', 'Attenzione'], fault: ['bad', 'Guasto'] };
  const statoInt = { 'da fare': 'neutral', 'in corso': 'warn', completato: 'ok' };
  const statoAll = { aperto: ['bad', 'Da gestire'], assegnato: ['warn', 'Assegnato'], risolto: ['ok', 'Risolto'] };
  const pill = (cls, txt) => `<span class="pill ${cls}">${esc(txt)}</span>`;
  const isToday = (iso) => day(iso) === 'Oggi';

  // ---------- Router ----------
  window.addEventListener('hashchange', render);
  function route() { return (location.hash.replace(/^#\/?/, '') || '').split('/'); }
  function go(path) { location.hash = '#/' + path; }

  function render() {
    const s = session();
    const [area, page, id] = route();
    closeModalIfStale();
    if (!s) return ($app.innerHTML = viewLogin());
    if (area === 'admin' && s.role !== 'admin') return ($app.innerHTML = shell(s, viewDenied()));
    if (s.role === 'admin') {
      if (area !== 'admin') return go('admin');
      const views = { '': viewAdminHome, impianti: viewImpianti, impianto: () => viewImpianto(id), allarmi: viewAllarmi, interventi: viewInterventi, team: viewTeam };
      return ($app.innerHTML = shell(s, (views[page || ''] || viewAdminHome)()));
    }
    if (area !== 'tech') return go('tech');
    const views = { '': viewTechHome, intervento: () => viewTechIntervento(id), allarmi: viewTechAllarmi, notifiche: viewTechNotifiche, profilo: viewTechProfilo };
    $app.innerHTML = shell(s, (views[page || ''] || viewTechHome)());
  }

  // ---------- Layout ----------
  function shell(s, content) {
    const [area, page] = route();
    const isAdmin = s.role === 'admin';
    const me = isAdmin ? { nome: 'Amministrazione', ruolo: 'Ufficio' } : byId('tecnici', s.id);
    const openAlarms = db.allarmi.filter((a) => a.stato === 'aperto').length;
    const unread = isAdmin ? 0 : db.notifiche.filter((n) => (n.tecnicoId === s.id || n.tecnicoId === 'all') && !n.letta).length;
    const items = isAdmin
      ? [['admin', '', '📊', 'Panoramica'], ['admin', 'impianti', '☀️', 'Impianti'], ['admin', 'allarmi', '⚠️', 'Allarmi', openAlarms], ['admin', 'interventi', '🛠️', 'Interventi'], ['admin', 'team', '👥', 'Team']]
      : [['tech', '', '📋', 'Oggi'], ['tech', 'allarmi', '⚠️', 'Allarmi'], ['tech', 'notifiche', '🔔', 'Notifiche', unread], ['tech', 'profilo', '👤', 'Profilo']];
    const active = (it) => (it[1] === (page || '') || (it[1] === 'impianti' && page === 'impianto') || (it[1] === '' && page === 'intervento')) && area === it[0];
    const link = (it) => `<a href="#/${it[0]}${it[1] ? '/' + it[1] : ''}" class="${active(it) ? 'active' : ''}"><span class="ico">${it[2]}</span><span>${it[3]}</span>${it[4] ? `<span class="badge">${it[4]}</span>` : ''}</a>`;
    return `
      <div class="shell ${isAdmin ? 'admin' : 'tech'}">
        <aside class="side">
          <div class="brand"><img src="icon.svg" alt="">SolarDesk</div>
          <nav class="nav">${items.map(link).join('')}</nav>
          <div class="side-foot">
            <div class="who"><div class="avatar">${initials(me.nome)}</div><div><b>${esc(me.nome)}</b><div class="small muted">${esc(me.ruolo)}</div></div></div>
            <button class="btn ghost block" data-action="logout">Esci</button>
          </div>
        </aside>
        <main class="main">
          <div class="mobile-head">
            <div class="brand"><img src="icon.svg" alt="">SolarDesk</div>
            <button class="btn ghost" data-action="logout" title="Esci"><span class="avatar">${initials(me.nome)}</span></button>
          </div>
          ${content}
        </main>
        <nav class="bottom-nav">${items.map(link).join('')}</nav>
      </div>`;
  }

  function viewDenied() {
    return `<div class="denied"><div class="big">🔒</div><h1>Area riservata</h1>
      <p class="muted">Questa sezione è visibile solo all'amministrazione.<br>Il tuo profilo da tecnico non ha accesso.</p>
      <a class="btn primary" href="#/tech">Torna alla mia giornata</a></div>`;
  }

  // ---------- Login ----------
  function viewLogin() {
    return `
      <div class="login"><div class="login-box">
        <div class="brand"><img src="icon.svg" alt="">SolarDesk</div>
        <h1>Chi sta entrando?</h1>
        <p class="muted">Demo: scegli un profilo per vedere cosa vede ciascuno.</p>
        <button class="role-card" data-action="login-admin">
          <span class="role-ico">🏢</span>
          <span><b>Amministrazione</b><span class="muted small">Panoramica impianti, produzione, allarmi, gestione squadre</span></span>
        </button>
        <button class="role-card" data-action="toggle-techs">
          <span class="role-ico">👷</span>
          <span><b>Tecnico</b><span class="muted small">I miei interventi, allarmi e notifiche sul telefono</span></span>
        </button>
        <div class="tech-pick" id="techPick">
          ${db.tecnici.map((t) => `<button data-action="login-tech" data-id="${t.id}"><b>${esc(t.nome)}</b> <span class="muted small">· ${esc(t.ruolo)}, zona ${esc(t.zona)}</span></button>`).join('')}
        </div>
        <p class="login-foot">Suggerimento: apri l'amministrazione sul computer e il tecnico sul telefono (o in un'altra scheda) per vedere arrivare le notifiche.<br>
        <button class="btn ghost small" data-action="reset" style="padding:6px 0;margin-top:6px">↺ Ripristina dati demo</button></p>
      </div></div>`;
  }

  // ---------- Admin: panoramica ----------
  function viewAdminHome() {
    const kwp = db.impianti.reduce((s, i) => s + i.kwp, 0);
    const prod = db.impianti.reduce((s, i) => s + i.prod, 0);
    const att = db.impianti.reduce((s, i) => s + i.atteso, 0);
    const perf = (prod / att) * 100;
    const inAllarme = db.impianti.filter((i) => i.stato !== 'ok').length;
    const aperti = db.allarmi.filter((a) => a.stato === 'aperto').length;
    const intOggi = db.interventi.filter((n) => isToday(n.data) && n.stato !== 'completato').length;
    const storico = db.storico.slice(0, -1).concat([prod / 1000]);
    const max = Math.max.apply(null, storico) * 1.1;
    const giorni = storico.map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (storico.length - 1 - i)); return i === storico.length - 1 ? 'Oggi' : d.toLocaleDateString('it-IT', { weekday: 'short' }); });
    const recenti = db.allarmi.filter((a) => a.stato !== 'risolto').slice(0, 4);
    return `
      <div class="topbar">
        <div><h1>Panoramica</h1><div class="muted small">${new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })} · dati aggiornati alle ${time(new Date().toISOString())}</div></div>
        <button class="btn primary" data-action="simulate">⚡ Simula un allarme</button>
      </div>
      <div class="grid kpis">
        <div class="card kpi"><div class="label">Produzione di oggi</div><div class="value num">${nf(prod / 1000, 2)}<small>MWh</small></div><div class="sub ${perf >= 90 ? 'up' : 'down'}">${nf(perf)}% dell'atteso</div></div>
        <div class="card kpi"><div class="label">Impianti seguiti</div><div class="value num">${db.impianti.length}</div><div class="sub muted">${nf(kwp, 1)} kWp totali</div></div>
        <div class="card kpi"><div class="label">Impianti con problemi</div><div class="value num">${inAllarme}</div><div class="sub ${aperti ? 'down' : 'up'}">${aperti ? aperti + ' allarmi da gestire' : 'Tutto sotto controllo'}</div></div>
        <div class="card kpi"><div class="label">Interventi di oggi</div><div class="value num">${intOggi}</div><div class="sub muted">${db.tecnici.length} tecnici attivi</div></div>
      </div>
      <div class="grid two">
        <div class="card">
          <div class="card-head"><h2>Produzione ultimi 7 giorni</h2><span class="muted small">MWh, tutti gli impianti</span></div>
          <div class="chart">${storico.map((v, i) => `<div class="col ${i === storico.length - 1 ? 'today' : ''}"><span class="v num">${nf(v, 1)}</span><div class="b" style="height:${(v / max) * 100}%"></div><span class="lab">${giorni[i]}</span></div>`).join('')}</div>
        </div>
        <div class="card">
          <div class="card-head"><h2>Allarmi attivi</h2><a href="#/admin/allarmi" class="small">Vedi tutti</a></div>
          ${recenti.length ? `<ul class="list">${recenti.map(alarmRow).join('')}</ul>` : '<div class="empty">Nessun allarme attivo 🎉</div>'}
        </div>
      </div>
      <div class="card" style="margin-top:14px">
        <div class="card-head"><h2>Attività recenti</h2></div>
        ${(db.eventi || []).length ? `<ul class="list">${db.eventi.slice(0, 6).map((e) => `<li><span>${e.daTecnico ? '👷' : '🏢'}</span><div class="grow">${esc(e.testo)}</div><span class="small muted">${when(e.ora)}</span></li>`).join('')}</ul>` : '<div class="empty small">Qui compariranno le azioni dell\'ufficio e dei tecnici.</div>'}
      </div>`;
  }

  function alarmRow(a) {
    const imp = byId('impianti', a.impiantoId);
    const tec = a.tecnicoId && byId('tecnici', a.tecnicoId);
    const st = statoAll[a.stato];
    return `<li><span class="dot ${a.gravita}"></span><div class="grow"><div class="t">${esc(a.titolo)}</div>
      <div class="small muted">${esc(imp.nome)} · ${when(a.ora)}${tec ? ' · ' + esc(tec.nome) : ''}</div></div>
      ${a.stato === 'aperto' ? `<button class="btn" data-action="assign" data-id="${a.id}">Assegna</button>` : pill(st[0], st[1])}</li>`;
  }

  // ---------- Admin: impianti ----------
  function viewImpianti() {
    return `
      <div class="topbar"><div><h1>Impianti</h1><div class="muted small">Produzione di oggi rispetto all'atteso (stima da irraggiamento)</div></div></div>
      <div class="card"><div class="table-wrap"><table>
        <thead><tr><th>Impianto</th><th>Tipo</th><th class="r">Potenza</th><th class="r">Oggi</th><th>Resa</th><th>Stato</th></tr></thead>
        <tbody>${db.impianti.map((i) => {
          const r = (i.prod / i.atteso) * 100; const st = statoImpianto[i.stato];
          return `<tr style="cursor:pointer" data-action="open-impianto" data-id="${i.id}">
            <td><b>${esc(i.nome)}</b><div class="small muted">${esc(i.comune)}</div></td>
            <td>${esc(i.tipo)}</td><td class="r num">${nf(i.kwp, 1)} kWp</td><td class="r num">${nf(i.prod, i.prod < 100 ? 1 : 0)} kWh</td>
            <td><div class="row" style="flex-wrap:nowrap"><div class="bar ${r < 80 ? 'bad' : r < 92 ? 'warn' : ''}"><i style="width:${Math.min(r, 100)}%"></i></div><span class="small num">${nf(r)}%</span></div></td>
            <td>${pill(st[0], st[1])}</td></tr>`;
        }).join('')}</tbody></table></div></div>`;
  }

  function viewImpianto(id) {
    const i = byId('impianti', id);
    if (!i) return '<div class="empty">Impianto non trovato</div>';
    const st = statoImpianto[i.stato];
    const all = db.allarmi.filter((a) => a.impiantoId === id);
    const ints = db.interventi.filter((n) => n.impiantoId === id).sort((a, b) => b.data.localeCompare(a.data));
    return `
      <a class="back" href="#/admin/impianti">← Impianti</a>
      <div class="topbar"><div><h1>${esc(i.nome)}</h1><div class="muted small">${esc(i.tipo)} · ${esc(i.comune)} · installato ${esc(i.installato)}</div></div>
        <div class="row">${pill(st[0], st[1])}<button class="btn primary" data-action="new-intervento" data-impianto="${i.id}">+ Pianifica intervento</button></div></div>
      <div class="grid kpis">
        <div class="card kpi"><div class="label">Potenza</div><div class="value num">${nf(i.kwp, 1)}<small>kWp</small></div></div>
        <div class="card kpi"><div class="label">Prodotto oggi</div><div class="value num">${nf(i.prod, 1)}<small>kWh</small></div></div>
        <div class="card kpi"><div class="label">Atteso oggi</div><div class="value num">${nf(i.atteso, 1)}<small>kWh</small></div></div>
        <div class="card kpi"><div class="label">Inverter</div><div class="value" style="font-size:16px">${esc(i.inverter)}</div></div>
      </div>
      <div class="grid two">
        <div class="card"><div class="card-head"><h2>Storico interventi</h2></div>
          ${ints.length ? `<ul class="list">${ints.map((n) => `<li><div class="grow"><div class="t">${esc(n.titolo)}</div><div class="small muted">${when(n.data)} · ${esc(byId('tecnici', n.tecnicoId).nome)}</div></div>${pill(statoInt[n.stato], n.stato)}</li>`).join('')}</ul>` : '<div class="empty small">Nessun intervento</div>'}</div>
        <div class="card"><div class="card-head"><h2>Allarmi</h2></div>
          ${all.length ? `<ul class="list">${all.map(alarmRow).join('')}</ul>` : '<div class="empty small">Nessun allarme</div>'}</div>
      </div>`;
  }

  // ---------- Admin: allarmi ----------
  function viewAllarmi() {
    const groups = [['aperto', 'Da gestire'], ['assegnato', 'Assegnati a un tecnico'], ['risolto', 'Risolti']];
    return `<div class="topbar"><div><h1>Allarmi</h1><div class="muted small">Segnalazioni automatiche dai sistemi di monitoraggio degli inverter</div></div>
      <button class="btn primary" data-action="simulate">⚡ Simula un allarme</button></div>
      ${groups.map(([k, t]) => { const l = db.allarmi.filter((a) => a.stato === k); return `<div class="card"><div class="card-head"><h2>${t}</h2><span class="muted small">${l.length}</span></div>${l.length ? `<ul class="list">${l.map(alarmRow).join('')}</ul>` : '<div class="empty small">Nessuno</div>'}</div>`; }).join('')}`;
  }

  // ---------- Admin: interventi ----------
  function viewInterventi() {
    const list = db.interventi.slice().sort((a, b) => a.data.localeCompare(b.data));
    return `<div class="topbar"><div><h1>Interventi</h1><div class="muted small">Pianificazione delle squadre</div></div>
      <button class="btn primary" data-action="new-intervento">+ Nuovo intervento</button></div>
      <div class="card"><div class="table-wrap"><table>
        <thead><tr><th>Quando</th><th>Intervento</th><th>Impianto</th><th>Tecnico</th><th>Stato</th></tr></thead>
        <tbody>${list.map((n) => `<tr><td class="num">${when(n.data)}</td><td><b>${esc(n.titolo)}</b><div class="small muted">${esc(n.tipo)}</div></td>
          <td>${esc(byId('impianti', n.impiantoId).nome)}</td><td>${esc(byId('tecnici', n.tecnicoId).nome)}</td><td>${pill(statoInt[n.stato], n.stato)}</td></tr>`).join('')}</tbody>
      </table></div></div>`;
  }

  // ---------- Admin: team ----------
  function viewTeam() {
    return `<div class="topbar"><div><h1>Team</h1><div class="muted small">Tecnici e comunicazioni</div></div>
      <button class="btn primary" data-action="broadcast">📣 Invia un avviso</button></div>
      <div class="card"><ul class="list">${db.tecnici.map((t) => {
        const aperti = db.interventi.filter((n) => n.tecnicoId === t.id && n.stato !== 'completato').length;
        const fatti = db.interventi.filter((n) => n.tecnicoId === t.id && n.stato === 'completato').length;
        return `<li><div class="avatar">${initials(t.nome)}</div><div class="grow"><div class="t">${esc(t.nome)}</div><div class="small muted">${esc(t.ruolo)} · zona ${esc(t.zona)} · ${esc(t.tel)}</div></div>
          <div class="small" style="text-align:right"><b>${aperti}</b> aperti<br><span class="muted">${fatti} completati</span></div>
          <button class="btn" data-action="broadcast" data-id="${t.id}">Scrivi</button></li>`;
      }).join('')}</ul></div>
      <div class="card"><div class="card-head"><h2>Chi vede cosa</h2></div>
        <div class="table-wrap"><table><thead><tr><th>Funzione</th><th>Amministrazione</th><th>Tecnico</th></tr></thead><tbody>
        ${[['Panoramica produzione e KPI', 1, 0], ['Elenco completo impianti', 1, 0], ['Assegnare interventi', 1, 0], ['Inviare avvisi al team', 1, 0], ['I propri interventi e checklist', 1, 1], ['Allarmi degli impianti', 1, 1], ['Notifiche sul telefono', 0, 1]]
          .map((r) => `<tr><td>${r[0]}</td><td>${r[1] ? '✅' : '—'}</td><td>${r[2] ? '✅' : '—'}</td></tr>`).join('')}
        </tbody></table></div></div>`;
  }

  // ---------- Tecnico ----------
  function myId() { return session().id; }
  function permissionBanner() {
    if (!('Notification' in window)) return `<div class="banner">Questo browser non supporta le notifiche. Su iPhone: aggiungi l'app alla schermata Home.</div>`;
    if (Notification.permission === 'default') return `<div class="banner"><span>🔔 Attiva le notifiche per ricevere allarmi e nuovi interventi.</span><button class="btn primary" data-action="enable-notif">Attiva</button></div>`;
    if (Notification.permission === 'denied') return `<div class="banner">Notifiche bloccate: riattivale dalle impostazioni del browser.</div>`;
    return '';
  }

  function taskCard(n) {
    const imp = byId('impianti', n.impiantoId);
    return `<button class="task" data-action="open-task" data-id="${n.id}">
      <div class="row" style="justify-content:space-between"><span class="when">${when(n.data)}</span>${pill(statoInt[n.stato], n.stato)}</div>
      <div class="t">${esc(n.titolo)}</div><div class="small muted">${esc(imp.nome)} · ${esc(imp.comune)} · ${esc(n.tipo)}</div></button>`;
  }

  function viewTechHome() {
    const me = byId('tecnici', myId());
    const mine = db.interventi.filter((n) => n.tecnicoId === me.id).sort((a, b) => a.data.localeCompare(b.data));
    const oggi = mine.filter((n) => isToday(n.data) && n.stato !== 'completato');
    const prossimi = mine.filter((n) => !isToday(n.data) && n.stato !== 'completato' && new Date(n.data) > new Date());
    const fatti = mine.filter((n) => n.stato === 'completato');
    return `${permissionBanner()}
      <div class="hello"><h1>Ciao ${esc(me.nome.split(' ')[0])} 👋</h1><div class="muted">${oggi.length ? `Hai ${oggi.length} intervent${oggi.length === 1 ? 'o' : 'i'} oggi` : 'Nessun intervento per oggi'}</div></div>
      <div class="section-title">Oggi</div>${oggi.length ? oggi.map(taskCard).join('') : '<div class="card empty small">Niente in programma per oggi</div>'}
      <div class="section-title">Prossimi giorni</div>${prossimi.length ? prossimi.map(taskCard).join('') : '<div class="card empty small">Nessun intervento in programma</div>'}
      ${fatti.length ? `<div class="section-title">Completati</div>${fatti.slice(0, 3).map(taskCard).join('')}` : ''}`;
  }

  let photoPreview = {};
  function viewTechIntervento(id) {
    const n = byId('interventi', id);
    if (!n || n.tecnicoId !== myId()) return '<div class="empty">Intervento non disponibile</div>';
    const imp = byId('impianti', n.impiantoId);
    const done = n.stato === 'completato';
    const checks = CHECKLIST.map((c, i) => `<label class="check"><input type="checkbox" data-action="check" data-id="${n.id}" data-i="${i}" ${n.checklist[i] ? 'checked' : ''} ${done || n.stato === 'da fare' ? 'disabled' : ''}><span>${esc(c)}</span></label>`).join('');
    const allChecked = CHECKLIST.every((_, i) => n.checklist[i]);
    return `<a class="back" href="#/tech">← La mia giornata</a>
      <div class="card">
        <div class="row" style="justify-content:space-between"><span class="muted small">${when(n.data)} · ${esc(n.tipo)}</span>${pill(statoInt[n.stato], n.stato)}</div>
        <h1 style="margin:8px 0 4px">${esc(n.titolo)}</h1>
        <div><b>${esc(imp.nome)}</b> · ${esc(imp.comune)}</div>
        <div class="small muted">${nf(imp.kwp, 1)} kWp · ${esc(imp.inverter)}</div>
        ${n.note ? `<p style="background:var(--surface-2);padding:10px 12px;border-radius:10px;margin:12px 0 0">📝 ${esc(n.note)}</p>` : ''}
        <div class="row" style="margin-top:14px">
          <a class="btn" href="https://maps.google.com/?q=${encodeURIComponent(imp.comune)}" target="_blank" rel="noopener">📍 Naviga</a>
          <a class="btn" href="tel:0000000000">📞 Chiama ufficio</a>
        </div>
      </div>
      ${n.stato === 'da fare' ? `<button class="btn primary block" style="margin-top:14px" data-action="start-task" data-id="${n.id}">▶ Inizia intervento</button>` : ''}
      <div class="section-title">Checklist</div>
      <div class="card" style="padding:4px 18px">${checks}</div>
      <div class="section-title">Foto</div>
      <label class="photo-drop">${photoPreview[n.id] ? `<img src="${photoPreview[n.id]}" alt="Foto intervento">` : (done ? 'Foto caricata ✅' : '📷 Scatta o carica una foto')}
        <input type="file" accept="image/*" capture="environment" hidden data-photo="${n.id}" ${done ? 'disabled' : ''}></label>
      ${done ? `<div class="card" style="margin-top:14px;text-align:center">✅ Intervento chiuso ${n.chiusoIl ? when(n.chiusoIl) : ''}</div>`
        : n.stato === 'in corso' ? `<button class="btn primary block" style="margin-top:18px" data-action="close-task" data-id="${n.id}" ${allChecked ? '' : 'disabled'}>Chiudi intervento</button>
          ${allChecked ? '' : '<p class="small muted" style="text-align:center">Completa la checklist per chiudere</p>'}` : ''}`;
  }

  function viewTechAllarmi() {
    const mine = db.allarmi.filter((a) => a.tecnicoId === myId() && a.stato !== 'risolto');
    const altri = db.allarmi.filter((a) => a.tecnicoId !== myId() && a.stato !== 'risolto');
    const row = (a) => { const imp = byId('impianti', a.impiantoId); return `<li><span class="dot ${a.gravita}"></span><div class="grow"><div class="t">${esc(a.titolo)}</div><div class="small muted">${esc(imp.nome)} · ${when(a.ora)}</div><div class="small" style="margin-top:4px">${esc(a.dettaglio)}</div></div></li>`; };
    return `<h1 class="hello">Allarmi</h1>
      <div class="section-title">Assegnati a me</div><div class="card">${mine.length ? `<ul class="list">${mine.map(row).join('')}</ul>` : '<div class="empty small">Nessun allarme assegnato a te</div>'}</div>
      <div class="section-title">Altri allarmi attivi</div><div class="card">${altri.length ? `<ul class="list">${altri.map(row).join('')}</ul>` : '<div class="empty small">Nessuno</div>'}</div>`;
  }

  function viewTechNotifiche() {
    const list = db.notifiche.filter((n) => n.tecnicoId === myId() || n.tecnicoId === 'all');
    const icon = { allarme: '⚠️', intervento: '🛠️', avviso: '📣' };
    const html = `${permissionBanner()}<div class="row" style="justify-content:space-between;margin:6px 0 16px"><h1>Notifiche</h1>
      ${list.some((n) => !n.letta) ? '<button class="btn" data-action="read-all">Segna tutte come lette</button>' : ''}</div>
      ${list.length ? list.map((n) => `<div class="notif ${n.letta ? '' : 'unread'}"><span class="ico">${icon[n.tipo] || '🔔'}</span><div><b>${esc(n.titolo)}</b><div class="small">${esc(n.testo)}</div><div class="small muted">${when(n.ora)}</div></div></div>`).join('') : '<div class="empty">Nessuna notifica</div>'}`;
    return html;
  }

  function viewTechProfilo() {
    const me = byId('tecnici', myId());
    const perm = 'Notification' in window ? { granted: 'Attive ✅', denied: 'Bloccate', default: 'Non ancora attivate' }[Notification.permission] : 'Non supportate';
    return `<h1 class="hello">Profilo</h1>
      <div class="card"><div class="row"><div class="avatar" style="width:52px;height:52px;font-size:18px">${initials(me.nome)}</div><div><h2>${esc(me.nome)}</h2><div class="muted small">${esc(me.ruolo)} · zona ${esc(me.zona)}</div></div></div></div>
      <div class="card"><div class="row" style="justify-content:space-between"><div><b>Notifiche</b><div class="small muted">${perm}</div></div>
        <button class="btn" data-action="test-notif">Prova notifica</button></div></div>
      <div class="card"><b>Installa l'app</b><p class="small muted" style="margin:6px 0 0">Android (Chrome): menu ⋮ → «Installa app».<br>iPhone (Safari): tasto Condividi → «Aggiungi alla schermata Home». Su iPhone le notifiche funzionano solo dopo questo passaggio.</p></div>
      <a class="btn" style="margin-top:14px" href="#/admin">Prova ad aprire l'area amministrazione →</a>
      <button class="btn block danger" style="margin-top:14px" data-action="logout">Esci</button>`;
  }

  // ---------- Modali ----------
  let modalRoute = null;
  function modal(html) {
    closeModal();
    const bg = document.createElement('div');
    bg.className = 'modal-bg'; bg.id = 'modal';
    bg.innerHTML = `<div class="modal" role="dialog">${html}</div>`;
    bg.addEventListener('click', (e) => { if (e.target === bg) closeModal(); });
    document.body.appendChild(bg);
    modalRoute = location.hash;
    const first = bg.querySelector('input, select, textarea'); if (first) first.focus();
  }
  function closeModal() { const m = document.getElementById('modal'); if (m) m.remove(); modalRoute = null; }
  function closeModalIfStale() { if (modalRoute !== null && modalRoute !== location.hash) closeModal(); }
  const techOptions = (sel) => db.tecnici.map((t) => `<option value="${t.id}" ${t.id === sel ? 'selected' : ''}>${esc(t.nome)} (zona ${esc(t.zona)})</option>`).join('');

  function assignModal(alarmId) {
    const a = byId('allarmi', alarmId); const imp = byId('impianti', a.impiantoId);
    modal(`<h2>Assegna allarme</h2>
      <p style="margin-top:-6px"><b>${esc(a.titolo)}</b><br><span class="muted small">${esc(imp.nome)} · ${esc(imp.comune)}</span></p>
      <form data-form="assign" data-id="${a.id}">
        <label class="field"><span>Tecnico</span><select name="tecnico">${techOptions()}</select></label>
        <label class="field"><span>Quando</span><select name="quando"><option value="0">Oggi, il prima possibile</option><option value="1">Domani mattina</option></select></label>
        <label class="field"><span>Note per il tecnico</span><textarea name="note" placeholder="Es. portare ricambi, contattare il cliente…"></textarea></label>
        <div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-action="close-modal">Annulla</button><button class="btn primary">Assegna e notifica</button></div>
      </form>`);
  }

  function interventoModal(impiantoId) {
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().slice(0, 10);
    modal(`<h2>Nuovo intervento</h2>
      <form data-form="intervento">
        <label class="field"><span>Impianto</span><select name="impianto">${db.impianti.map((i) => `<option value="${i.id}" ${i.id === impiantoId ? 'selected' : ''}>${esc(i.nome)} – ${esc(i.comune)}</option>`).join('')}</select></label>
        <label class="field"><span>Tipo</span><select name="tipo"><option>Manutenzione ordinaria</option><option>Pulizia moduli</option><option>Verifica</option><option>Guasto</option></select></label>
        <label class="field"><span>Titolo</span><input name="titolo" required value="Controllo periodico"></label>
        <div class="row" style="flex-wrap:nowrap"><label class="field" style="flex:1"><span>Data</span><input type="date" name="data" value="${dateStr}" required></label>
          <label class="field" style="flex:1"><span>Ora</span><input type="time" name="ora" value="09:00" required></label></div>
        <label class="field"><span>Tecnico</span><select name="tecnico">${techOptions()}</select></label>
        <label class="field"><span>Note</span><textarea name="note"></textarea></label>
        <div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-action="close-modal">Annulla</button><button class="btn primary">Pianifica e notifica</button></div>
      </form>`);
  }

  function broadcastModal(tecnicoId) {
    modal(`<h2>${tecnicoId ? 'Messaggio a ' + esc(byId('tecnici', tecnicoId).nome) : 'Avviso al team'}</h2>
      <form data-form="broadcast">
        <label class="field"><span>Destinatari</span><select name="to"><option value="all">Tutti i tecnici</option>${db.tecnici.map((t) => `<option value="${t.id}" ${t.id === tecnicoId ? 'selected' : ''}>${esc(t.nome)}</option>`).join('')}</select></label>
        <label class="field"><span>Titolo</span><input name="titolo" required value="${tecnicoId ? 'Messaggio dall’ufficio' : 'Avviso dall’ufficio'}"></label>
        <label class="field"><span>Messaggio</span><textarea name="testo" required placeholder="Es. domani cantiere a Cremona anticipato alle 7:30"></textarea></label>
        <div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-action="close-modal">Annulla</button><button class="btn primary">Invia notifica</button></div>
      </form>`);
  }

  // ---------- Azioni ----------
  const actions = {
    'login-admin': () => { setSession({ role: 'admin' }); go('admin'); render(); },
    'toggle-techs': () => document.getElementById('techPick').classList.toggle('open'),
    'login-tech': (el) => { setSession({ role: 'tech', id: el.dataset.id }); go('tech'); render(); },
    logout: () => { setSession(null); location.hash = ''; render(); },
    reset: () => { if (confirm('Ripristinare i dati iniziali della demo?')) { try { localStorage.removeItem(KEY); } catch (e) {} db = load(); seen = snapshotSeen(); if (channel) channel.postMessage('sync'); toast('Dati ripristinati'); render(); } },
    'close-modal': closeModal,
    'open-impianto': (el) => go('admin/impianto/' + el.dataset.id),
    assign: (el) => assignModal(el.dataset.id),
    'new-intervento': (el) => interventoModal(el.dataset.impianto),
    broadcast: (el) => broadcastModal(el.dataset.id),
    simulate: () => {
      const pool = db.impianti.filter((i) => i.stato === 'ok');
      if (!pool.length) return toast('Tutti gli impianti hanno già un problema', 'Ripristina i dati della demo dal login.');
      const imp = pool[Math.floor(Math.random() * pool.length)];
      const casi = [['Inverter in errore', 'L’inverter segnala un errore di rete (codice 2002) e si è fermato.', 'alta', 'fault', 0.35],
        ['Produzione sotto l’atteso (-18%)', 'Calo di resa rispetto agli impianti vicini: possibile guasto su una stringa.', 'media', 'warning', 0.82]];
      const c = casi[Math.floor(Math.random() * casi.length)];
      imp.stato = c[3]; imp.prod = +(imp.atteso * c[4]).toFixed(1);
      const a = { id: uid('a'), impiantoId: imp.id, titolo: c[0], dettaglio: c[1], gravita: c[2], ora: new Date().toISOString(), stato: 'aperto' };
      db.allarmi.unshift(a);
      logEvent(`Nuovo allarme su ${imp.nome}: ${c[0]}`);
      save();
      toast('⚠️ Nuovo allarme', `${imp.nome}: ${c[0]}`);
      assignModal(a.id);
    },
    'open-task': (el) => go('tech/intervento/' + el.dataset.id),
    'start-task': (el) => {
      const n = byId('interventi', el.dataset.id); n.stato = 'in corso';
      const me = byId('tecnici', myId());
      logEvent(`${me.nome} ha iniziato «${n.titolo}» – ${byId('impianti', n.impiantoId).nome}`, true);
      save();
    },
    check: (el) => { const n = byId('interventi', el.dataset.id); n.checklist[+el.dataset.i] = el.checked; save(); },
    'close-task': (el) => {
      const n = byId('interventi', el.dataset.id); const imp = byId('impianti', n.impiantoId); const me = byId('tecnici', myId());
      n.stato = 'completato'; n.chiusoIl = new Date().toISOString();
      db.allarmi.forEach((a) => { if (a.impiantoId === imp.id && a.stato !== 'risolto' && a.tecnicoId === me.id) a.stato = 'risolto'; });
      if (!db.allarmi.some((a) => a.impiantoId === imp.id && a.stato !== 'risolto')) { imp.stato = 'ok'; imp.prod = +(imp.atteso * 0.97).toFixed(1); }
      logEvent(`${me.nome} ha chiuso «${n.titolo}» – ${imp.nome}`, true);
      save();
      toast('Intervento chiuso', 'L’ufficio è stato avvisato.');
    },
    'read-all': () => { db.notifiche.forEach((n) => { if (n.tecnicoId === myId() || n.tecnicoId === 'all') n.letta = true; }); save(); },
    'enable-notif': async () => {
      try { const p = await Notification.requestPermission(); if (p === 'granted') { toast('Notifiche attivate'); systemNotify('SolarDesk', 'Le notifiche sono attive. Riceverai qui allarmi e interventi.', '#/tech'); } } catch (e) {}
      render();
    },
    'test-notif': async () => {
      if ('Notification' in window && Notification.permission === 'default') await Notification.requestPermission();
      systemNotify('Notifica di prova', 'Così arriveranno allarmi e nuovi interventi.', '#/tech/notifiche');
      toast('Notifica di prova', 'Così arriveranno allarmi e nuovi interventi.');
      render();
    }
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || el.tagName === 'INPUT') return;
    const fn = actions[el.dataset.action];
    if (fn) { e.preventDefault(); fn(el); }
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.action === 'check') actions.check(el);
    if (el.dataset.photo && el.files && el.files[0]) {
      const r = new FileReader();
      r.onload = () => { photoPreview[el.dataset.photo] = r.result; render(); };
      r.readAsDataURL(el.files[0]);
    }
  });

  document.addEventListener('submit', (e) => {
    const f = e.target; const type = f.dataset.form; if (!type) return;
    e.preventDefault();
    const v = Object.fromEntries(new FormData(f).entries());
    if (type === 'assign') {
      const a = byId('allarmi', f.dataset.id); const imp = byId('impianti', a.impiantoId); const t = byId('tecnici', v.tecnico);
      const data = new Date(); if (v.quando === '1') { data.setDate(data.getDate() + 1); data.setHours(8, 30, 0, 0); } else data.setMinutes(data.getMinutes() + 60, 0, 0);
      a.stato = 'assegnato'; a.tecnicoId = t.id;
      db.interventi.push({ id: uid('n'), impiantoId: imp.id, tecnicoId: t.id, tipo: 'Guasto', titolo: a.titolo, data: data.toISOString(), stato: 'da fare', note: v.note, checklist: [] });
      notifyTech(t.id, `⚠️ Allarme: ${imp.nome}`, `${a.titolo}. Intervento assegnato a te per ${day(data.toISOString()).toLowerCase()}.`, 'allarme');
      logEvent(`Allarme su ${imp.nome} assegnato a ${t.nome}`);
      closeModal(); save(); toast('Notifica inviata', `${t.nome} riceverà l'allarme sul telefono.`);
    }
    if (type === 'intervento') {
      const imp = byId('impianti', v.impianto); const t = byId('tecnici', v.tecnico);
      const data = new Date(`${v.data}T${v.ora}`).toISOString();
      db.interventi.push({ id: uid('n'), impiantoId: imp.id, tecnicoId: t.id, tipo: v.tipo, titolo: v.titolo, data, stato: 'da fare', note: v.note, checklist: [] });
      notifyTech(t.id, '🛠️ Nuovo intervento', `${v.titolo} – ${imp.nome}, ${when(data).toLowerCase()}`, 'intervento');
      logEvent(`Pianificato «${v.titolo}» su ${imp.nome} per ${t.nome}`);
      closeModal(); save(); toast('Intervento pianificato', `${t.nome} è stato avvisato.`);
    }
    if (type === 'broadcast') {
      notifyTech(v.to, v.titolo, v.testo, 'avviso');
      logEvent(`Avviso inviato a ${v.to === 'all' ? 'tutti i tecnici' : byId('tecnici', v.to).nome}: «${v.titolo}»`);
      closeModal(); save(); toast('Avviso inviato');
    }
  });

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  // Apertura di una notifica: il service worker ci passa la pagina da mostrare
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.url) location.hash = e.data.url; });
  }

  // segna come lette le notifiche quando il tecnico apre la pagina notifiche
  window.addEventListener('hashchange', () => {
    const s = session(); const [area, page] = route();
    if (s && s.role === 'tech' && area === 'tech' && page === 'notifiche') {
      setTimeout(() => { let ch = false; db.notifiche.forEach((n) => { if ((n.tecnicoId === s.id || n.tecnicoId === 'all') && !n.letta) { n.letta = true; ch = true; } }); if (ch) save(); }, 2500);
    }
  });

  render();
})();
