import { correctPhoto } from './photo.js';
import { muteVideo, combineBeforeAfter, videoWithText, frameFromVideo, TRACKS, trackFor, nextMusic, addMusicBed, behindSupported, behindPreview, behindVideo } from './video.js';

// Fehler vom Handy an die App melden (nur Fehlertext, keine Bilder/Daten) – damit Probleme nachvollziehbar sind
function logError(msg) { try { fetch('/api/clientlog', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ msg: String(msg).slice(0, 400), ua: navigator.userAgent.slice(0, 160) }) }).catch(() => {}); } catch {} }
addEventListener('error', e => logError('error: ' + (e.message || '') + ' @' + (e.filename || '').split('/').pop() + ':' + (e.lineno || '')));
addEventListener('unhandledrejection', e => logError('promise: ' + (e.reason?.message || e.reason)));


const $ = (s, el = document) => el.querySelector(s);
const view = $('#view');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let TREATMENTS = {};
let HOOKS = {};

function toast(msg, ms = 3200) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), ms);
}

async function api(path, opts = {}) {
  let res;
  try {
    res = await fetch(path, { credentials: 'same-origin', ...opts, headers: { ...(opts.body && !(opts.body instanceof Blob) ? { 'content-type': 'application/json' } : {}), ...(opts.headers || {}) } });
  } catch (e) {
    throw new Error('Keine Verbindung zum Server – bitte Internet prüfen und erneut versuchen.');
  }
  if (res.status === 401 && path !== '/api/login') { showLogin(); throw new Error('Bitte anmelden'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Fehler ' + res.status);
  return data;
}
const post = (path, body) => api(path, { method: 'POST', body: JSON.stringify(body || {}) });
const file = key => `/api/file/${encodeURIComponent(key)}`;

// ---------------- Login ----------------
function showLogin() {
  $('#tabs').hidden = true; $('#gear').hidden = true;
  view.innerHTML = `<div class="login">
    <img src="/logo.png" alt="nmy cosmetics" style="width:200px">
    <h1>Willkommen, <i>Nikita</i></h1><p class="lead">Deine Marketing-Abteilung.</p>
    <form id="f"><label class="field"><span>Passwort</span><input type="password" id="pw" autocomplete="current-password" required></label>
    <button class="btn primary block">Anmelden</button></form></div>`;
  $('#f').onsubmit = async e => {
    e.preventDefault();
    try { await post('/api/login', { password: $('#pw').value }); start(); } catch (er) { toast(er.message); }
  };
}

// ---------------- Gemeinsame Bausteine ----------------
const ICON = {
  upload: '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  chat: '<path d="M20.5 12a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.1-4.2A8.5 8.5 0 1 1 20.5 12z"/>',
  plusChat: '<path d="M20.5 12a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.1-4.2A8.5 8.5 0 1 1 20.5 12z"/><path d="M12 8.5v7M8.5 12h7"/>',
  share: '<path d="M4 13v6a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-6M12 3v12M8 7l4-4 4 4"/>',
  idea: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',
  auto: '<path d="M20 11a8 8 0 0 0-14.7-4.3L4 8.5M4 4v4.5h4.5M4 13a8 8 0 0 0 14.7 4.3l1.3-1.8M20 20v-4.5h-4.5"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  user: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.7 18.4a6 6 0 0 1 10.6 0"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.7 2.7L16.2 9.5"/>',
};
const ico = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
const LOADING = '<div class="loading"><span></span><span></span><span></span></div>';
const toDate = s => (s instanceof Date ? s : new Date(typeof s === 'number' ? s : /T/.test(s) ? s : String(s).replace(' ', 'T') + 'Z'));
const berlinDay = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(toDate(d));
const berlinTime = d => new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' }).format(toDate(d));
function dayLabel(d, long = true) {
  const k = berlinDay(d), now = Date.now();
  const txt = new Intl.DateTimeFormat('de-DE', long ? { timeZone: 'Europe/Berlin', weekday: 'long', day: 'numeric', month: 'long' } : { timeZone: 'Europe/Berlin', weekday: 'short', day: '2-digit', month: '2-digit' }).format(toDate(d));
  const rel = k === berlinDay(now) ? 'Heute' : k === berlinDay(now + 864e5) ? 'Morgen' : k === berlinDay(now - 864e5) ? 'Gestern' : '';
  return rel ? (long ? `<b>${rel}</b> · ${txt}` : rel) : long ? txt : txt.replace(/\.$/, '');
}
function groupByDay(list, field) {
  const out = [];
  for (const p of list) {
    const k = p[field] ? berlinDay(p[field]) : '–';
    if (!out.length || out.at(-1).k !== k) out.push({ k, label: p[field] ? dayLabel(p[field]) : 'Ohne Termin', items: [] });
    out.at(-1).items.push(p);
  }
  return out;
}
const secHead = (title, link, linkText) => `<div class="sec-head"><h2>${title}</h2>${link ? `<a href="${link}">${linkText}</a>` : ''}</div>`;

/** Kompakte Zeile für Übersichten (Heute) */
function postRow(p) {
  const [st, cls] = STATUS[p.status] || [p.status, ''];
  const th = p.assets[0] ? `<img src="${file(p.assets[0])}" alt="" loading="lazy">` : p.video ? `<video src="${file(p.video)}#t=0.5" muted playsinline preload="metadata"></video>` : '';
  const when = p.scheduled_at ? `${dayLabel(p.scheduled_at, false)} · ${berlinTime(p.scheduled_at)} Uhr` : esc(p.when || '');
  return `<a class="prow" href="#plan"><span class="th">${th}</span><span class="tx"><span class="label">${KIND[p.kind] || p.kind}${p.aktion ? ' · ' + esc(p.aktion) : p.treatment ? ' · ' + esc(p.treatment) : ''}</span><b>${when}</b></span><span class="badge ${cls}">${st}</span></a>`;
}

// ---------------- Heute ----------------
async function viewHeute() {
  view.innerHTML = LOADING;
  const [s, posts, ig, set, comments] = await Promise.all([api('/api/stats'), api('/api/posts?scope=kommend'), api('/api/instagram'), api('/api/settings'), api('/api/kommentare').catch(() => [])]);
  const k = s.kpi, diff = k.bookings30 - k.baseline;
  const n = st => posts.filter(p => p.status === st).length;
  const pl = (x, one, many) => `${x} ${x === 1 ? one : many}`;
  const todo = [];
  if (!ig.connected) todo.push(['bad', 'Instagram verbinden', 'Ohne Verbindung wird nichts automatisch veröffentlicht.', '#einstellungen?offen=verbindungen']);
  if (n('bereit')) todo.push(['wait', `${pl(n('bereit'), 'Reel', 'Reels')} bereit zum Posten`, 'Trend-Sound in Instagram wählen und posten – ca. 1 Minute.', '#plan']);
  if (n('fehler')) todo.push(['bad', `${pl(n('fehler'), 'Beitrag', 'Beiträge')} mit Fehler`, 'Ansehen und fortsetzen oder löschen.', '#plan']);
  const pr = comments.filter(c => c.status === 'pruefen').length;
  if (pr) todo.push(['bad', `${pl(pr, 'Kommentar', 'Kommentare')} selbst beantworten`, 'Kritik und heikle Fragen beantwortet die App bewusst nicht.', '#kundinnen']);
  if (!set.gemini_key) todo.push(['wait', 'Gemini-Schlüssel eintragen', 'Für Captions, Trends und Analysen – kostenlos.', '#einstellungen?offen=verbindungen']);
  if (!set.gmailSeen) todo.push(['wait', 'Gmail verbinden', 'Damit Treatwell-Buchungen gezählt werden und du E-Mails bekommst.', '#einstellungen?offen=verbindungen']);
  if (!set.google_review_url) todo.push(['', 'Google-Bewertungslink hinterlegen', 'Dann kannst du Kundinnen per QR-Code um eine Bewertung bitten.', '#bewertung']);
  if (n('pausiert')) todo.push(['', `${pl(n('pausiert'), 'Beitrag', 'Beiträge')} pausiert`, 'Wird erst nach „Fortsetzen“ veröffentlicht.', '#plan']);
  const soon = posts.filter(p => p.kind !== 'story' && !['pausiert', 'fehler'].includes(p.status) && p.scheduled_at && toDate(p.scheduled_at) - Date.now() < 3 * 864e5);
  if (ig.connected && !soon.length) todo.push(['wait', 'Keine Beiträge in den nächsten 3 Tagen', 'Lade ein Ergebnis hoch oder fülle den Plan auf.', '#neu']);
  const next = posts.filter(p => p.status !== 'pausiert').slice(0, 4);

  view.innerHTML = `
    <p class="label">${new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}</p>
    <h1>Hallo <i>Nikita</i></h1>
    <p class="lead">${ig.connected ? `@${esc(ig.username)} ist verbunden – Beiträge, Stories und Antworten laufen automatisch.` : 'Instagram ist noch nicht verbunden.'}</p>

    ${secHead(`Zu erledigen${todo.length ? ` <span class="count">${todo.length}</span>` : ''}`)}
    ${todo.length
      ? `<div class="todo">${todo.map(([c, t, d, h]) => `<a href="${h}"><span class="dot ${c}"></span><span class="tx"><b>${t}</b><span>${d}</span></span>${ico('chev')}</a>`).join('')}</div>`
      : `<div class="card done">${ico('check')}<span><b>Alles erledigt.</b><br><span class="muted small">Die App plant und veröffentlicht automatisch weiter.</span></span></div>`}

    ${secHead('Schnellzugriff')}
    <div class="tiles">
      <a class="tile dark" href="#hochladen">${ico('upload')}<b>Ergebnis hochladen</b><span>Fotos oder Video einer Kundin</span></a>
      <a class="tile" href="#aktion">${ico('calendar')}<b>Eigene Aktion</b><span>z. B. Black Friday</span></a>
      <a class="tile" href="#bewertung">${ico('star')}<b>Bewertung anfragen</b><span>QR-Code oder WhatsApp</span></a>
      <button class="tile" id="wa">${ico('plusChat')}<b>Buchung eintragen</b><span>per WhatsApp oder Telefon</span></button>
      <a class="tile" href="#skripte" style="grid-column:span 2">${ico('mic')}<b>Reel-Skripte</b><span>Fertige Texte für Reels, in denen du sprichst</span></a>
    </div>

    ${secHead('Letzte 30 Tage', '#analyse', 'Analyse ›')}
    <div class="kpis">
      <div class="kpi"><span class="label">Buchungen</span><b>${k.bookings30}</b><span class="small ${diff >= 0 ? 'up' : 'down'}">${diff >= 0 ? '+' : '−'}${Math.abs(diff).toLocaleString('de-DE', { maximumFractionDigits: 1 })} zum Startwert</span></div>
      <div class="kpi"><span class="label">Buchungs-Klicks</span><b>${k.clicks30}</b><span class="small muted">über deine Buchungsseite</span></div>
      <div class="kpi"><span class="label">Beiträge</span><b>${k.posts30}</b><span class="small muted">+ ${k.stories30} Stories</span></div>
      <div class="kpi"><span class="label">Follower</span><b>${k.followers ?? '–'}</b><span class="small muted">${k.followersDelta != null ? (k.followersDelta >= 0 ? '+' : '') + k.followersDelta + ' seit Start' : 'nach Verbindung'}</span></div>
    </div>

    ${secHead('Als Nächstes', '#plan', 'Ganzer Plan ›')}
    ${next.length ? `<div class="prows">${next.map(postRow).join('')}</div>` : '<div class="card empty">Noch nichts geplant. Lade Material hoch oder fülle den Plan auf.</div>'}`;
  $('#wa').onclick = () => quickBooking();
}

// ---------------- Erstellen ----------------
async function viewNeu() {
  view.innerHTML = LOADING;
  const [s, tr] = await Promise.all([api('/api/stats'), api('/api/sprechreels').catch(() => ({ reels: [] }))]);
  const f = s.insights.find(i => i.kind === 'filmideen');
  const choice = (href, icon, t, d, main) => `<a class="choice${main ? ' main' : ''}" href="${href}"><span class="icw">${ico(icon)}</span><span class="tx"><b>${t}</b><span>${d}</span></span>${ico('chev')}</a>`;
  view.innerHTML = `
    <p class="label">Erstellen</p>
    <h1>Was möchtest du <i>zeigen?</i></h1>
    <p class="lead">Du wählst das Material – Bearbeitung, Caption, Hashtags und die beste Sendezeit übernimmt die App.</p>
    ${choice('#hochladen', 'upload', 'Kundinnen-Ergebnis', 'Vorher-/Nachher-Fotos oder Videos. Daraus entstehen Beitrag, Reel und Story.', true)}
    ${choice('#skripte', 'mic', 'Reel-Skripte', `${(tr.reels || []).length} Skripte zum Einsprechen – mit Hooks, Punkten und Abschluss.`)}
    ${choice('#hochladen?modus=eigen', 'person', 'Ich & Homestudio', 'Fotos von dir oder deinem Studio für einen persönlichen Beitrag.')}
    ${choice('#aktion', 'calendar', 'Eigene Aktion', 'Dein Bild, Video oder Text an festen Tagen – z. B. Black Friday.')}
    ${choice('#plan?scope=online', 'share', 'Beitrag in Story teilen', 'Einen deiner Instagram-Beiträge erneut in der Story zeigen.')}
    ${secHead('Sprech-Reels <i>du vor der Kamera</i>', '#skripte', 'Alle Skripte ›')}
    <p class="muted small" style="margin:-4px 0 10px">Fertige Skripte zum Einsprechen – je 3 Hooks zur Wahl. Die App merkt sich, welche Hook-Art bei dir die meiste Reichweite bringt, und empfiehlt sie dann zuerst. Ca. 20–40 Sekunden, am Stück gefilmt.</p>
    <div id="talk"></div>
    <div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" id="talkmore">↻ Andere Vorschläge</button></div>
    <details class="card talkguide" style="margin-top:12px"><summary><b>So wirkt dein Sprech-Reel professionell</b></summary>
      <ul class="small" style="margin:10px 0 0;padding-left:18px;line-height:1.55">
        <li><b>Licht:</b> Gesicht zum Fenster, Tageslicht von vorn – kein Licht im Rücken.</li>
        <li><b>Kamera:</b> Handy hochkant, Rückkamera (schärfer), auf Augenhöhe, Linse vorher abwischen.</li>
        <li><b>Abstand:</b> Kopf bis Brust im Bild, oben etwas Luft – dort steht später der Text.</li>
        <li><b>Ton:</b> Ruhiger Raum, Fenster zu, keine Musik im Hintergrund (Originalton bleibt erhalten).</li>
        <li><b>Start:</b> Ab der ersten Sekunde sprechen – kein „Hallo, ich bin …“ vorweg. Der erste Satz ist der Hook.</li>
        <li><b>Sprechen:</b> In die Linse schauen, nicht aufs Display. Lieber 3 Versuche – den besten hochladen.</li>
        <li><b>Für „Text hinter dir“:</b> 1–1,5 m Abstand, über deinem Kopf ein gutes Stück Wand frei lassen, ruhiger Hintergrund. Ist kein Platz, lässt die App das große Wort weg – lesbar bleibt es immer.</li>
        <li><b>Untertitel:</b> Beim Teilen in Instagram zusätzlich „Untertitel“ einschalten – viele schauen ohne Ton.</li>
      </ul></details>
    ${secHead('Filmideen <i>diese Woche</i>')}
    <div class="card">${f
      ? `<p class="muted small">Reels bringen die meiste Reichweite. Einfach beim nächsten Termin filmen und hochladen.</p><pre class="ai" style="margin-top:8px">${esc(f.content)}</pre>`
      : '<p class="muted small">Kommen jeden Dienstag automatisch (sobald der Gemini-Schlüssel eingetragen ist).</p>'}
      <button class="btn sm" id="fi" style="margin-top:10px">Neue Ideen</button></div>`;
  // Sprech-Reels: 2 Skripte als Vorschau – alle Skripte auf der eigenen Seite „Reel-Skripte“
  const reels = tr.reels || []; let at = 0;
  try { sessionStorage.setItem('nmy_talk', JSON.stringify(reels)); } catch { /* egal */ }
  const showTalk = () => talkCards($('#talk'), [0, 1].map(i => reels[(at + i) % reels.length]).filter((r, i, a) => r && a.indexOf(r) === i), reels, tr.hookStats?.learned, showTalk);
  showTalk();
  $('#talkmore').onclick = () => { at = (at + 2) % Math.max(1, reels.length); showTalk(); };
  $('#fi').onclick = async () => { $('#fi').disabled = true; $('#fi').textContent = 'Einen Moment …'; try { await post('/api/filmideen'); route(); } catch (e) { toast(e.message, 6000); $('#fi').disabled = false; $('#fi').textContent = 'Neue Ideen'; } };
}

// ---------------- Reel-Skripte (Sprech-Reels) ----------------
const TALK_CHOSEN = {};
function talkCards(box, list, reels, learned, rerender) {
  if (!list.length) { box.innerHTML = '<div class="card empty">Keine Skripte in dieser Auswahl.</div>'; return; }
  const hookOf = r => r.hooks.find(x => x.type === TALK_CHOSEN[r.id]) || r.hooks[0];
  box.innerHTML = list.map(r => { const hk = hookOf(r); return `<details class="card talk" data-id="${r.id}">
    <summary><span class="label">${esc(r.format)} · ${esc(r.treatment)}${r.done ? ' · <span class="up">gefilmt ✓</span>' : ''}</span>
      <b class="tt">${esc(r.title)}</b><span class="hook">„${esc(hk.say)}“</span><span class="more small muted">3 Hooks & Skript ansehen ›</span></summary>
    <div class="sbody">
      <span class="k">1 · Wähle deinen Hook – ab der ersten Sekunde sagen</span>
      <div class="hooks">${r.hooks.map(x => `<button class="hk" data-t="${x.type}" aria-pressed="${x === hk}">
        <span class="ht">${esc(x.label)}${x.best ? ` · <b>★ ${learned ? 'bei dir am stärksten' : 'Empfehlung'}</b>` : ''}${x.avg != null ? ` · Ø ${x.avg} Reichweite` : ''}</span>
        <span class="hs">${esc(x.say)}</span><span class="hv">Im Video: ${esc(x.text.replace(/_/g, ''))}</span></button>`).join('')}</div>
      <span class="k" style="margin-top:14px">2 · Deine Punkte</span>
      <ol class="script">${r.points.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      <p class="say"><span class="k">3 · Abschluss</span>${esc(r.close)}</p></div>
    <p class="small"><span class="k">Effekt „Text hinter dir“</span>Großes Wort hinter dir: <b>${esc(r.big)}</b></p>
    <p class="small muted"><span class="k">Filmtipp</span>${esc(r.tip)}</p>
    <div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap">
      <a class="btn primary sm" href="#aktion?sprech=${r.id}&h=${hk.type}">Video hochladen & einplanen</a>
      <button class="btn sm" data-done="${r.done ? 0 : 1}">${r.done ? 'Doch nicht gefilmt' : 'Schon gefilmt ✓'}</button></div>
  </details>`; }).join('');
  box.querySelectorAll('.hk').forEach(b => (b.onclick = e => {
    e.preventDefault();
    const card = b.closest('.talk'), r = reels.find(x => x.id === card.dataset.id);
    TALK_CHOSEN[r.id] = b.dataset.t; const hk = hookOf(r);
    card.querySelectorAll('.hk').forEach(x => x.setAttribute('aria-pressed', x === b));
    card.querySelector('summary .hook').textContent = `„${hk.say}“`;
    card.querySelector('a.btn.primary').href = `#aktion?sprech=${r.id}&h=${hk.type}`;
  }));
  box.querySelectorAll('[data-done]').forEach(b => (b.onclick = async () => {
    const id = b.closest('.talk').dataset.id, on = b.dataset.done === '1';
    await post('/api/sprechreels/' + id, { done: on });
    const r = reels.find(x => x.id === id); r.done = on; toast(on ? 'Als gefilmt markiert – kommt erst später wieder.' : 'Wieder offen'); rerender();
  }));
}

async function viewSkripte() {
  view.innerHTML = LOADING;
  const tr = await api('/api/sprechreels').catch(() => ({ reels: [] }));
  const reels = tr.reels || [];
  try { sessionStorage.setItem('nmy_talk', JSON.stringify(reels)); } catch { /* egal */ }
  const topics = [...new Set(reels.map(r => r.treatment))];
  const st = { t: '', open: true };
  view.innerHTML = `
    <p class="label">Erstellen</p>
    <h1>Reel-<i>Skripte</i></h1>
    <p class="lead">${reels.length} fertige Skripte für Reels, in denen du sprichst – je 3 Hooks zur Wahl, Punkte zum Ablesen und ein starker Abschluss. Ca. 20–40 Sekunden.</p>
    <div class="chips" id="sk_t"><button class="chip" data-t="" aria-pressed="true">Alle</button>${topics.map(t => `<button class="chip" data-t="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('')}</div>
    <label class="check" style="margin:10px 0 4px"><input type="checkbox" id="sk_open" checked><span>Nur noch nicht gefilmte</span></label>
    <p class="muted small" id="sk_n" style="margin:6px 0 10px"></p>
    <div id="sk_list"></div>
    <details class="card talkguide" style="margin-top:14px"><summary><b>So wirkt dein Sprech-Reel professionell</b></summary>
      <ul class="small" style="margin:10px 0 0;padding-left:18px;line-height:1.55">
        <li><b>Licht:</b> Gesicht zum Fenster, Tageslicht von vorn – kein Licht im Rücken.</li>
        <li><b>Kamera:</b> Handy hochkant, Rückkamera (schärfer), auf Augenhöhe, Linse vorher abwischen.</li>
        <li><b>Abstand:</b> Kopf bis Brust im Bild, oben etwas Luft – dort steht später der Text.</li>
        <li><b>Start:</b> Ab der ersten Sekunde sprechen – der erste Satz ist der Hook.</li>
        <li><b>Für „Text hinter dir“:</b> 1–1,5 m Abstand, über deinem Kopf ein Stück Wand frei lassen.</li>
        <li><b>Untertitel:</b> Beim Teilen in Instagram „Untertitel“ einschalten – viele schauen ohne Ton.</li>
      </ul></details>`;
  const show = () => {
    const list = reels.filter(r => (!st.t || r.treatment === st.t) && (!st.open || !r.done));
    $('#sk_n').textContent = `${list.length} ${list.length === 1 ? 'Skript' : 'Skripte'} · ${reels.filter(r => r.done).length} schon gefilmt`;
    talkCards($('#sk_list'), list, reels, tr.hookStats?.learned, show);
  };
  $('#sk_t').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; st.t = b.dataset.t; view.querySelectorAll('#sk_t .chip').forEach(c => c.setAttribute('aria-pressed', c === b)); show(); };
  $('#sk_open').onchange = e => { st.open = e.target.checked; show(); };
  show();
}

async function quickBooking() {
  const keys = Object.keys(TREATMENTS);
  const choice = prompt('Welche Behandlung? (Nummer)\n' + keys.map((k, i) => `${i + 1} = ${TREATMENTS[k]}`).join('\n'), '1');
  if (choice == null) return;
  const treatment = keys[+choice - 1] || null;
  await post('/api/bookings', { source: 'whatsapp', treatment });
  toast('Buchung eingetragen – danke!');
  route();
}

// ---------------- Hochladen ----------------
const SLOTS = [
  { role: 'vorher', t: 'Vorher', h: 'vor der Behandlung' },
  { role: 'danach', t: 'Direkt danach', h: 'frisches Ergebnis' },
  { role: 'abgeheilt', t: 'Abgeheilt', h: 'optional, z. B. beim Nachtermin' },
  { role: 'video', t: 'Video', h: 'ab 3 Sek., hochkant · Ton wird entfernt', video: true },
];

const OWN_SLOTS = [
  { role: 'ich-1', t: 'Foto von mir', h: 'Porträt, gern bei der Arbeit' },
  { role: 'ich-2', t: 'Noch eins', h: 'optional' },
  { role: 'studio-1', t: 'Homestudio', h: 'Raum, Liege, Licht' },
  { role: 'studio-2', t: 'Studio-Detail', h: 'optional, z. B. Pigmente, Deko' },
  { role: 'studio-3', t: 'Studio-Detail', h: 'optional' },
];

async function viewUpload() {
  const approved = ((await api('/api/settings')).music_approved || '').split(',').filter(Boolean);
  const mode = new URLSearchParams(location.hash.split('?')[1]).get('modus') === 'eigen' ? 'eigen' : 'kundin';
  const own = mode === 'eigen';
  const slots = own ? OWN_SLOTS : SLOTS;
  const MUSIC = TRACKS.filter(t => approved.includes(t.id));
  // Standard: freigegebene NMY-Musik passend zum Thema (läuft automatisch) – sonst Trend-Sound selbst in Instagram wählen
  const autoTrack = (t, ba = false) => trackFor(own ? 'studio' : t, { ba, approved }) || 'trend';
  const state = { treatment: 'powder-brows', files: {}, originals: {}, smooth: false, edit: false, music: autoTrack('powder-brows'), musicAuto: true, ba: {}, baLabel: 'Direkt danach' };
  view.innerHTML = `
    <p class="label">Neues Material</p>
    <h1>Hochladen & <i>fertig.</i></h1>
    <p class="lead">Die App korrigiert das Licht, erstellt Beitrag, Story und Caption und plant alles automatisch ein.</p>
    <div class="chips" style="margin-bottom:4px">
      <a class="chip" href="#hochladen" aria-pressed="${!own}" style="display:flex;align-items:center;text-decoration:none">Kundin</a>
      <a class="chip" href="#hochladen?modus=eigen" aria-pressed="${own}" style="display:flex;align-items:center;text-decoration:none">Ich & Homestudio</a></div>
    <div ${own ? 'hidden' : ''}><h2>Behandlung</h2>
    <div class="chips" id="chips">${Object.entries(TREATMENTS).map(([k, v]) => `<button class="chip" data-k="${k}" aria-pressed="${k === state.treatment}">${esc(v)}</button>`).join('')}</div></div>
    <h2>${own ? 'Fotos von dir & deinem Studio' : 'Fotos & Video'}</h2>
    ${own ? '<p class="muted small" style="margin-bottom:10px">Daraus entsteht je ein persönlicher Beitrag zu einem deiner Werte bzw. ein Studio-Beitrag plus eine Story – nur dann, wenn du hier Fotos hochlädst.</p>' : ''}
    <div class="slots">${slots.map(s => `<label class="slot" data-role="${s.role}"><span class="t">${s.t}</span><span class="h">${s.h}</span>
      <input type="file" accept="${s.video ? 'video/*' : 'image/*'}"></label>`).join('')}</div>
    <div class="card" ${own ? 'hidden' : ''} style="margin-top:12px"><span class="label">Vorher / Nachher als Video</span>
      <p class="muted small" style="margin:4px 0 10px">Zwei Videos → ein Reel: erst „Vorher“, weicher Übergang, dann das Ergebnis. Ideal für Lippen & Brauen.</p>
      <div class="slots baslots">
        <label class="slot" data-ba="vb"><span class="t">Vorher-Video</span><span class="h">ca. 3–12 Sek.</span><input type="file" accept="video/*"></label>
        <label class="slot" data-ba="va"><span class="t">Nachher-Video</span><span class="h">ca. 3–15 Sek.</span><input type="file" accept="video/*"></label></div>
      <div class="chips" id="balabel" style="margin-top:10px"><button class="chip" data-v="Direkt danach" aria-pressed="true">Nachher = Direkt danach</button><button class="chip" data-v="Abgeheilt" aria-pressed="false">Nachher = Abgeheilt</button></div>
      <p class="muted small" id="bainfo" style="margin-top:8px">Das Zusammensetzen dauert auf dem iPhone ca. 1–3 Minuten – App dabei bitte geöffnet lassen.</p></div>
    <label class="check" style="background:var(--card);border:1px solid var(--line)"><input type="checkbox" id="edit">
      <span><b>Bilder bearbeiten</b> – Licht & Farbe angleichen<br><span class="muted small">Aus: Fotos bleiben genau so, wie sie sind (z. B. bereits professionell bearbeitet).</span></span></label>
    <label class="check" id="smoothbox" style="background:var(--card);border:1px solid var(--line)" hidden><input type="checkbox" id="smooth">
      <span><b>Profi-Look</b> – Haut dezent glätten, Details schärfen<br><span class="muted small" id="smoothinfo"></span></span></label>
    <p class="muted small" style="margin-top:8px">Tipp: immer gleicher Winkel auf der Liege, Gesicht mittig, kein Filter.</p>
    <label class="field" ${own ? 'hidden' : ''}><span>Notiz (optional, ohne Namen)</span><input type="text" id="note" placeholder="z. B. Korrektur alter Brauen, sehr natürlich gewünscht"></label>
    <div class="card" id="musicpick" hidden><span class="label">Musik zum Video</span>
      <p class="muted small" style="margin:4px 0 10px">Der Originalton wird immer entfernt.${MUSIC.length ? '' : ' Eigene NMY-Musik kannst du unter <a href="#einstellungen?offen=musik">Einstellungen → Musik</a> anhören und freigeben.'}</p>
      <div class="chips" id="tracks">${[...MUSIC, { id: 'trend', name: 'Trend-Sound in Instagram' }, { id: '', name: 'Ohne Musik' }].map(t => `<button class="chip" data-t="${t.id}" aria-pressed="${t.id === state.music}">${t.name}</button>`).join('')}</div>
      ${MUSIC.length ? '<p class="muted small" style="margin-top:6px">Die App wählt automatisch die Musik passend zur Behandlung (Lippen „Seide“, Brauen „Morgenlicht“, Vorher/Nachher „Glow“, Studio „Ruhe“) – du kannst jederzeit wechseln.</p>' : ''}
      <p class="muted small" id="trendinfo" hidden style="margin-top:8px">Du bekommst zur Sendezeit eine Nachricht, öffnest das Video mit einem Tipp in Instagram und wählst dort den Sound. <b>Abmahnsicher:</b> Sounds aus der Meta Sound Collection bzw. ruhige Instrumentals ohne bekannten Interpreten. <b>Nicht:</b> bekannte Chart-Hits oder „Originalton“ anderer Accounts.</p>
      <audio id="preview" controls preload="none" style="width:100%;margin-top:10px"></audio>
      <p class="label" style="margin-top:14px">Text im Video</p>
      <p class="muted small" style="margin:4px 0 8px">Steht das ganze Reel über im Video – in deiner NMY-Schrift. Wähle einen Vorschlag oder schreib deinen eigenen.</p>
      <div class="chips" id="hookchips"></div>
      <input type="text" id="vtext" maxlength="80" style="margin-top:8px" placeholder="z. B. Frische Lippen – ohne Lippenstift.">
      <button class="btn sm" id="vtextapply" style="margin-top:8px">Text ins Video übernehmen</button>
      <label class="check" style="margin-top:12px;background:none;padding:0"><input type="checkbox" id="cover" checked><span><b>Startbild erstellen</b> – Titelbild im NMY-Look, passend zu deinem Feed</span></label>
      <p class="label" style="margin-top:12px">Vorschau fertiges Video</p>
      <video id="vprev" controls playsinline style="width:100%;max-height:420px;border-radius:12px;background:#000;margin-top:6px" hidden></video></div>
    <label class="check" id="musicbox" hidden><input type="checkbox" id="music"><span><b>Ton ist stumm:</b> Ich habe das Video in der Fotos-App stummgeschaltet (Bearbeiten → Lautsprecher-Symbol). <span class="muted small">Videos werden immer ohne Originalton veröffentlicht.</span></span></label>
    <label class="check" ${own ? 'hidden' : ''}><input type="checkbox" id="consent"><span>Die Kundin hat schriftlich eingewilligt, dass diese Fotos/Videos auf Instagram veröffentlicht werden.</span></label>
    <button class="btn primary block" id="go" disabled>Hochladen & Beiträge erstellen</button>
    <div id="prog" hidden><div class="progress"><div></div></div><p class="muted small" id="progtxt"></p></div>`;

  const ZONE = { 'powder-brows': 'Brauen', browlifting: 'Brauen', 'lip-blush': 'Lippen', lashlifting: 'Augen & Wimpern' };
  const info = () => {
    const z = ZONE[state.treatment];
    if (own) { $('#smoothinfo').textContent = 'Porträts: Haut dezent geglättet, Augen und Lippen bleiben scharf. Studiofotos: Licht und Schärfe.'; return; }
    $('#smoothinfo').textContent = state.treatment === 'microneedling'
      ? 'Bei Microneedling wird die Haut nicht geglättet – sie ist ja das Ergebnis. Licht und Schärfe werden trotzdem optimiert.'
      : `Die ${z} bleiben unverändert (echtes Ergebnis). Vorher und Nachher werden gleich bearbeitet.`;
  };
  info();
  const processPhoto = async (role) => {
    const slot = view.querySelector(`.slot[data-role="${role}"]`);
    const f = state.originals[role]; if (!f) return;
    slot.querySelectorAll('img,.tag,.h.busy').forEach(n => n.remove());
    slot.insertAdjacentHTML('beforeend', '<span class="h busy">Foto wird bearbeitet …</span>');
    try {
      const out = await correctPhoto(f, { treatment: own ? (role.startsWith('ich') ? 'portrait' : 'studio') : state.treatment, smooth: state.smooth, edit: state.edit });
      state.files[role] = out;
      slot.querySelector('.h.busy')?.remove();
      const what = out.original ? 'unbearbeitet' : out.smoothed ? 'Profi-Look' : out.face || !state.smooth || state.treatment === 'microneedling' || role.startsWith('studio') ? 'Licht & Schärfe' : 'Licht & Schärfe · kein Gesicht erkannt';
      slot.insertAdjacentHTML('beforeend', `<img src="${out.preview}" alt=""><span class="tag">${slot.querySelector('.t').textContent} · ${what}</span>`);
      // Ergebnisfotos: grobe/komprimierte Fotos sofort melden (würden auf Instagram verpixelt aussehen)
      if (out.lowQuality && !own) toast('Achtung: Dieses Foto ist unscharf oder stark komprimiert (z. B. aus WhatsApp, Instagram oder ein Screenshot) und würde auf Instagram verpixelt aussehen. Bitte das Original aus deiner Fotos-App wählen.', 9000);
    } catch (e) { slot.querySelector('.h.busy')?.remove(); toast('Foto konnte nicht gelesen werden: ' + e.message); }
    check();
  };
  // Reels immer mit Text: ohne eigene Eingabe der erste Hook der Behandlung
  const vtext = () => $('#vtext').value.trim() || ((HOOKS[state.treatment] || [])[0] || TREATMENTS[state.treatment] || 'NMY Cosmetics').replace(/_/g, '');
  // Vorschläge: jeweils 4, zuletzt genutzte stehen hinten – „Andere Vorschläge“ blättert weiter
  let hookPage = 0;
  const renderHooks = (next = false) => {
    const all = HOOKS[state.treatment] || [];
    hookPage = next ? hookPage + 1 : 0;
    const start = all.length ? (hookPage * 4) % all.length : 0;
    const hs = [...all.slice(start), ...all.slice(0, start)].slice(0, 4);
    $('#hookchips').innerHTML = hs.map(h => `<button class="chip" data-h="${esc(h)}">${esc(h.replace(/_/g, ''))}</button>`).join('') +
      (all.length > 4 ? '<button class="chip" data-more="1">↻ Andere Vorschläge</button>' : '');
    if (!$('#vtext').dataset.touched && !next) $('#vtext').value = (hs[0] || '').replace(/_/g, '');
  };
  renderHooks();
  $('#hookchips').onclick = e => {
    if (e.target.closest('[data-more]')) return renderHooks(true);
    const b = e.target.closest('[data-h]'); if (!b) return; $('#vtext').value = b.dataset.h.replace(/_/g, ''); $('#vtext').dataset.touched = '1';
  };
  $('#vtext').oninput = () => ($('#vtext').dataset.touched = '1');
  const processVideo = async () => {
    if (state.files.video?.ba) { toast('Es wird das Vorher/Nachher-Reel verwendet.', 4000); return; }
    const { f, duration, secs, tag } = state.videoOriginal;
    const music = state.music && state.music !== 'trend' ? state.music : null;
    $('#go').disabled = true;
    let muted;
    try { muted = await videoWithText(f, { text: vtext(), label: TREATMENTS[state.treatment], duration, music }, t => { tag.textContent = t; }); }
    catch (e) {
      // Text einfügen klappt auf diesem Handy gerade nicht → Video trotzdem (ohne Ton) hochladbar machen
      logError('videoWithText: ' + (e?.message || e));
      toast('Der Text konnte nicht ins Video eingefügt werden – das Video wird ohne Text vorbereitet.', 7000);
      muted = await muteVideo(f, t => { tag.textContent = t; }, { music, duration });
    }
    state.files.video = { file: muted, video: true, duration, muted: true };
    tag.textContent = `Video${secs} · ${music ? 'Musik „' + TRACKS.find(t => t.id === music).name + '“' : state.music === 'trend' ? 'Trend-Sound in Instagram' : 'ohne Ton'} ✓`;
    const vp = $('#vprev'); if (vp.src) URL.revokeObjectURL(vp.src); vp.src = URL.createObjectURL(muted); vp.hidden = false;
    check();
  };
  const processBA = async () => {
    const { vb, va } = state.ba; if (!vb || !va) return;
    const tags = ['vb', 'va'].map(k => view.querySelector(`[data-ba="${k}"] .tag`));
    const say = t => tags.forEach(x => x && (x.textContent = t));
    $('#go').disabled = true;
    const baTrack = autoTrack(state.treatment, true); // Vorher/Nachher-Reveal → „Kino“ oder „Glow“
    if (state.musicAuto && baTrack !== 'trend' && state.music !== baTrack) {
      state.music = baTrack; view.querySelectorAll('#tracks .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.t === baTrack)); setPreview();
    }
    const music = state.music && state.music !== 'trend' ? state.music : null;
    const out = await combineBeforeAfter(vb.f, va.f, { durBefore: vb.duration, durAfter: va.duration, afterLabel: state.baLabel, music, text: vtext(), label: TREATMENTS[state.treatment] }, say);
    state.files.video = { file: out.file, video: true, duration: out.duration, muted: true, ba: true };
    say(`Reel ${Math.round(out.duration)} Sek. ✓`);
    const vp = $('#vprev'); if (vp.src) URL.revokeObjectURL(vp.src); vp.src = URL.createObjectURL(out.file); vp.hidden = false;
    check();
  };
  const reprocessAll = async () => { for (const role of Object.keys(state.originals)) await processPhoto(role); };
  $('#chips').onclick = e => {
    const b = e.target.closest('.chip'); if (!b) return;
    state.treatment = b.dataset.k;
    view.querySelectorAll('#chips .chip').forEach(c => c.setAttribute('aria-pressed', c === b));
    if (state.musicAuto && state.music !== autoTrack(state.treatment)) {
      state.music = autoTrack(state.treatment);
      view.querySelectorAll('#tracks .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.t === state.music)); setPreview();
      if (state.videoOriginal && state.files.video?.muted && !state.files.video?.ba) processVideo().catch(er => toast('Musik konnte nicht unterlegt werden: ' + er.message, 6000));
    }
    info(); reprocessAll(); renderHooks();
  };
  $('#smooth').onchange = () => { state.smooth = $('#smooth').checked; reprocessAll(); };
  $('#edit').onchange = () => { state.edit = $('#edit').checked; $('#smoothbox').hidden = !state.edit; reprocessAll(); };
  const setPreview = () => {
    const a = $('#preview'); const real = state.music && state.music !== 'trend';
    if (real) { a.src = `/musik/${state.music}.m4a?v=2`; a.hidden = false; } else { a.removeAttribute('src'); a.hidden = true; }
    $('#trendinfo').hidden = state.music !== 'trend';
  };
  setPreview();
  $('#tracks').onclick = async e => {
    const b = e.target.closest('.chip'); if (!b) return;
    state.music = b.dataset.t; state.musicAuto = false;
    view.querySelectorAll('#tracks .chip').forEach(c => c.setAttribute('aria-pressed', c === b));
    setPreview();
    if (state.ba.vb && state.ba.va) {
      try { await processBA(); } catch (er) { toast('Video konnte nicht erstellt werden: ' + er.message, 7000); }
    } else if (state.videoOriginal && state.files.video?.muted) {
      $('#go').disabled = true;
      try { await processVideo(); } catch (er) { toast('Musik konnte nicht unterlegt werden: ' + er.message, 6000); }
    }
  };
  const check = () => {
    const needsConfirm = !!state.files.video && !state.files.video.muted;
    $('#musicbox').hidden = !needsConfirm;
    $('#go').disabled = !((own || $('#consent').checked) && Object.keys(state.files).length && (!needsConfirm || $('#music').checked));
  };
  $('#consent').onchange = check;
  $('#music').onchange = check;
  // Vorher-/Nachher-Videos
  const videoDuration = f => new Promise(res => {
    const v = document.createElement('video'); v.preload = 'metadata'; v.muted = true; v.playsInline = true;
    v.onloadedmetadata = () => res(isFinite(v.duration) ? v.duration : null); v.onerror = () => res(null); v.src = URL.createObjectURL(f);
    setTimeout(() => res(null), 8000);
  });
  view.querySelectorAll('[data-ba]').forEach(slot => {
    const input = slot.querySelector('input');
    input.onchange = async () => {
      const f = input.files[0]; if (!f) return;
      const duration = await videoDuration(f);
      if (duration != null && duration < 2) { toast('Bitte ein Video ab 2 Sekunden wählen.'); input.value = ''; return; }
      slot.querySelectorAll('video,.tag').forEach(n => n.remove());
      slot.insertAdjacentHTML('beforeend', `<video src="${URL.createObjectURL(f)}" muted playsinline></video><span class="tag">${duration ? Math.round(duration) + ' Sek.' : 'Video'}</span>`);
      slot.classList.add('filled');
      state.ba[slot.dataset.ba] = { f, duration };
      $('#musicpick').hidden = false;
      if (state.ba.vb && state.ba.va) {
        if (state.videoOriginal) toast('Das Vorher/Nachher-Reel ersetzt das einzelne Video.', 5000);
        try { await processBA(); } catch (e) { console.warn(e); toast('Vorher/Nachher-Video konnte auf diesem Handy nicht erstellt werden: ' + e.message, 9000); }
      }
    };
  });
  $('#vtextapply').onclick = async () => {
    $('#vtext').dataset.touched = '1';
    try {
      if (state.ba.vb && state.ba.va) await processBA();
      else if (state.videoOriginal) await processVideo();
      else toast('Bitte zuerst ein Video wählen.');
    } catch (e) { toast('Text konnte nicht eingefügt werden: ' + e.message, 7000); }
  };
  $('#balabel').onclick = async e => {
    const b = e.target.closest('.chip'); if (!b) return;
    state.baLabel = b.dataset.v; view.querySelectorAll('#balabel .chip').forEach(c => c.setAttribute('aria-pressed', c === b));
    if (state.ba.vb && state.ba.va) { try { await processBA(); } catch (er) { toast(er.message, 7000); } }
  };
  view.querySelectorAll('.slots:not(.baslots) .slot').forEach(slot => {
    const input = slot.querySelector('input');
    input.onchange = async () => {
      const f = input.files[0]; if (!f) return;
      const role = slot.dataset.role;
      slot.querySelectorAll('img,video,.tag').forEach(n => n.remove());
      if (role === 'video') {
        if (f.size > 1024 * 1024 * 1024) { toast('Video zu groß (max. 1 GB)'); return; }
        const src = URL.createObjectURL(f);
        const duration = await new Promise(res => {
          const v = document.createElement('video'); v.preload = 'metadata'; v.muted = true; v.playsInline = true;
          v.onloadedmetadata = () => res(isFinite(v.duration) ? v.duration : null); v.onerror = () => res(null); v.src = src;
          setTimeout(() => res(null), 8000);
        });
        if (duration != null && duration < 3) { toast('Instagram nimmt Videos erst ab 3 Sekunden an – bitte ein etwas längeres Video wählen.', 6000); input.value = ''; return; }
        const secs = duration ? ` · ${Math.round(duration)} Sek.` : '';
        slot.insertAdjacentHTML('beforeend', `<video src="${src}" muted playsinline></video><span class="tag">Ton wird entfernt …</span>`);
        const tag = slot.querySelector('.tag');
        state.videoOriginal = { f, duration, secs, tag };
        $('#musicpick').hidden = false;
        try {
          await processVideo();
        } catch (e) {
          console.warn(e); logError('processVideo: ' + (e?.message || e));
          // Ohne automatische Stummschaltung nur nach ausdrücklicher Bestätigung
          state.files[role] = { file: f, video: true, duration, muted: false };
          tag.textContent = `Video${secs} · Ton nicht entfernt`;
          toast('Der Ton konnte auf diesem Handy nicht automatisch entfernt werden. Bitte das Video in der Fotos-App stummschalten (Bearbeiten → Lautsprecher-Symbol antippen → Fertig) und dann bestätigen.', 9000);
        }
      } else {
        state.originals[role] = f;
        await processPhoto(role);
      }
      slot.classList.add('filled');
      check();
    };
  });

  $('#go').onclick = async () => {
    const btn = $('#go'); btn.disabled = true;
    const prog = $('#prog'); prog.hidden = false;
    const bar = prog.querySelector('.progress div'), txt = $('#progtxt');
    const setP = (p, t) => { bar.style.width = Math.round(p * 100) + '%'; txt.textContent = t; };
    try {
      const set = await post('/api/sets', own ? { treatment: 'ich-studio', note: '', consent: true } : { treatment: state.treatment, note: $('#note').value, consent: $('#consent').checked });
      const entries = Object.entries(state.files);
      for (const [i, [role, f]] of entries.entries()) {
        const base = i / entries.length, span = 1 / entries.length;
        if (f.video) await uploadVideo(set.id, f.file, f.duration, f.muted ? 'auto' : 'bestaetigt', p => setP((base + p * span) * 0.85, `Video wird hochgeladen … ${Math.round(p * 100)} %`));
        else {
          setP(base * 0.85, `Foto „${role}“ wird hochgeladen …`);
          await api(`/api/media?set=${set.id}&role=${role.split('-')[0]}&w=${f.width}&h=${f.height}&edit=${f.original ? 'original' : f.smoothed ? 'profi' : 'licht'}`, { method: 'PUT', body: f.blob, headers: { 'content-type': 'image/jpeg' } });
        }
      }
      if (state.files.video && $('#cover').checked) {
        setP(0.88, 'Startbild wird erstellt …');
        try {
          const src = state.files.video.ba ? state.ba.va.f : state.videoOriginal.f;
          const dur = state.files.video.ba ? state.ba.va.duration : state.videoOriginal.duration;
          const frame = await frameFromVideo(src, Math.min(1.2, (dur || 3) / 3));
          const c = await correctPhoto(frame, { edit: false, smooth: false, treatment: 'studio' });
          await api(`/api/media?set=${set.id}&role=cover&w=${c.width}&h=${c.height}&edit=original`, { method: 'PUT', body: c.blob, headers: { 'content-type': 'image/jpeg' } });
        } catch (e) { console.warn('Startbild', e); }
      }
      setP(0.9, 'Beiträge werden erstellt …');
      const r = await post(`/api/sets/${set.id}/planen`, { manual: !!state.files.video && state.music === 'trend', coverText: vtext(), ba: !!state.files.video?.ba });
      setP(1, 'Fertig!');
      if (state.files.video && state.musicAuto && state.music && state.music !== 'trend') nextMusic(); // nächstes Mal ein anderer passender Titel
      toast(`${r.created.length} Beiträge erstellt und eingeplant.`, 4500);
      setTimeout(() => (location.hash = '#plan'), 900);
    } catch (e) {
      toast('Fehler: ' + e.message, 6000); btn.disabled = false;
    }
  };
}

async function uploadVideo(setId, f, duration, muted, onProgress) {
  const PART = 10 * 1024 * 1024;
  const { id, key, uploadId } = await post('/api/media/mpu/start', { set: setId, mime: f.type || 'video/mp4', size: f.size });
  const parts = [];
  const n = Math.ceil(f.size / PART);
  for (let i = 0; i < n; i++) {
    const chunk = f.slice(i * PART, Math.min(f.size, (i + 1) * PART));
    const part = await api(`/api/media/mpu/part?key=${encodeURIComponent(key)}&uploadId=${encodeURIComponent(uploadId)}&n=${i + 1}`, { method: 'PUT', body: chunk, headers: { 'content-type': 'application/octet-stream' } });
    parts.push(part);
    onProgress((i + 1) / n);
  }
  return post('/api/media/mpu/complete', { id, key, uploadId, parts, set: setId, mime: f.type || 'video/mp4', size: f.size, duration, muted });
}


// ---------------- Eigene Aktion ----------------
const todayStr = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

async function viewAktion() {
  const approved = ((await api('/api/settings')).music_approved || '').split(',').filter(Boolean);
  const MUSIC = TRACKS.filter(t => approved.includes(t.id));
  const st = { kind: 'story', content: 'bild', repeat: 'taeglich', media: null, music: 'trend', file: null, aiCaption: false };
  view.innerHTML = `
    <p class="label">Eigene Aktion</p>
    <h1>Du bestimmst, <i>was</i> und <i>wann.</i></h1>
    <p class="lead">Z. B. Black Friday: dein eigenes Bild oder Video, täglich in der Story bis zu einem Datum – die App postet automatisch.</p>
    <label class="field"><span>Name der Aktion</span><input type="text" id="a_title" placeholder="z. B. Black Friday" maxlength="60"></label>
    <h2>Was soll gepostet werden?</h2>
    <div class="chips" id="a_kind">
      <button class="chip" data-v="story" aria-pressed="true">Story</button>
      <button class="chip" data-v="post" aria-pressed="false">Beitrag (Feed)</button>
      <button class="chip" data-v="reel" aria-pressed="false">Reel</button></div>
    <h2>Inhalt</h2>
    <div class="chips" id="a_content">
      <button class="chip" data-v="bild" aria-pressed="true">Eigenes Bild</button>
      <button class="chip" data-v="video" aria-pressed="false">Eigenes Video</button>
      <button class="chip" data-v="text" aria-pressed="false">Nur Text (NMY-Stil)</button></div>
    <div id="a_media" style="margin-top:12px">
      <label class="slot" style="aspect-ratio:9/16;max-width:220px"><span class="t" id="a_slot_t">Bild wählen</span><span class="h" id="a_slot_h">fertig gestaltet, wird nicht beschnitten</span><input type="file" id="a_file" accept="image/*"></label>
      <label class="check" id="a_editbox" style="background:var(--card);border:1px solid var(--line)"><input type="checkbox" id="a_edit"><span><b>Bild bearbeiten</b> – Licht & Farbe angleichen<br><span class="muted small">Aus lassen, wenn dein Bild schon fertig gestaltet ist.</span></span></label>
      <div class="card" id="a_musicbox" hidden><span class="label">Musik zum Video</span>
        <p class="muted small" style="margin:4px 0 10px">Du entscheidest: Originalton behalten, eigene NMY-Musik, Trend-Sound in Instagram oder ganz ohne Ton.</p>
        <div class="chips" id="a_music">${[{ id: 'original', name: 'Originalton behalten' }, ...MUSIC, { id: 'trend', name: 'Trend-Sound in Instagram' }, { id: '', name: 'Ohne Ton' }].map(t => `<button class="chip" data-t="${t.id}" aria-pressed="${t.id === 'trend'}">${t.name}</button>`).join('')}</div>
        <label class="check" id="a_origbox" hidden><input type="checkbox" id="a_orig"><span><b>Ton ist sauber:</b> Im Video ist nur eigener Ton (z. B. meine Stimme) oder Musik, für die ich eine Lizenz habe – kein Radio, kein Spotify, keine fremden Songs.</span></label>
        <p class="muted small" id="a_trendinfo" style="margin-top:8px">Trend-Sound heißt: Du bekommst an jedem Tag eine Nachricht und postest selbst mit einem Tipp. Für tägliche Stories lieber NMY-Musik oder ohne Musik – dann läuft alles automatisch.</p>
        <label class="field" style="margin-top:10px"><span>Text im Video (immer eingeblendet)</span><input type="text" id="a_vtext" maxlength="80" placeholder="leer = Name der Aktion"></label>
        <video id="a_vprev" controls playsinline style="width:100%;max-height:420px;border-radius:12px;background:#000;margin-top:10px" hidden></video></div>
    </div>
    <div id="a_textbox" hidden>
      <label class="field"><span>Überschrift</span><input type="text" id="a_head" maxlength="70" placeholder="z. B. Black _Friday_ bei NMY"></label>
      <label class="field"><span>Text</span><textarea id="a_body" style="min-height:90px" maxlength="180" placeholder="z. B. Nur vom 27.–30.11.: …"></textarea></label>
      <label class="field"><span>Button</span><input type="text" id="a_pill" maxlength="28" value="Link in der Bio"></label>
      <p class="muted small">Tipp: Ein Wort mit _Unterstrichen_ wird kursiv hervorgehoben.</p></div>
    <div id="a_capbox" hidden>
      <h2>Caption</h2>
      <textarea id="a_caption" placeholder="Text unter dem Beitrag …"></textarea>
      <button class="btn sm" id="a_ai" style="margin-top:8px">Von Gemini vorschlagen lassen</button>
      <p class="muted small" style="margin-top:6px">Angebote und Zeiträume übernimmt die KI nur, wenn du sie oben im Text oder hier selbst nennst.</p></div>
    <h2>Wann?</h2>
    <div class="chips" id="a_repeat">
      <button class="chip" data-v="taeglich" aria-pressed="true">Täglich von … bis …</button>
      <button class="chip" data-v="einmal" aria-pressed="false">Einmal an einem Tag</button></div>
    <div class="row" style="margin-top:10px;gap:10px">
      <label class="field" style="flex:1;margin:0"><span id="a_startlbl">Von</span><input type="date" id="a_start" value="${todayStr()}"></label>
      <label class="field" style="flex:1;margin:0" id="a_endwrap"><span>Bis</span><input type="date" id="a_end" value="${todayStr()}"></label></div>
    <label class="field"><span>Uhrzeit</span><input type="time" id="a_time" value="10:00"></label>
    <p class="muted small" id="a_hint"></p>
    <label class="check"><input type="checkbox" id="a_consent"><span>Falls Kundinnen zu sehen sind: Ihre schriftliche Einwilligung liegt vor.</span></label>
    <p class="muted small">Rechtlich wichtig: Rabatte und „statt“-Preise nur nennen, wenn sie stimmen; Zeiträume genau angeben.</p>
    <button class="btn primary block" id="a_go">Aktion einplanen</button>
    <div id="a_prog" hidden><div class="progress"><div></div></div><p class="muted small" id="a_progtxt"></p></div>`;

  const chipGroup = (id, key, after) => { $('#' + id).onclick = e => {
    const b = e.target.closest('.chip'); if (!b) return;
    st[key] = b.dataset.v; view.querySelectorAll(`#${id} .chip`).forEach(c => c.setAttribute('aria-pressed', c === b)); after && after();
  }; };
  const sync = () => {
    if (st.kind === 'reel' && st.content !== 'video') { st.content = 'video'; view.querySelectorAll('#a_content .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.v === 'video')); }
    $('#a_media').hidden = st.content === 'text';
    $('#a_textbox').hidden = st.content !== 'text';
    $('#a_capbox').hidden = st.kind === 'story';
    $('#a_editbox').hidden = st.content !== 'bild';
    $('#a_musicbox').hidden = st.content !== 'video';
    $('#a_file').accept = st.content === 'video' ? 'video/*' : 'image/*';
    $('#a_slot_t').textContent = st.content === 'video' ? 'Video wählen' : 'Bild wählen';
    $('#a_endwrap').hidden = st.repeat !== 'taeglich';
    $('#a_startlbl').textContent = st.repeat === 'taeglich' ? 'Von' : 'Am';
    const n = st.repeat === 'taeglich' ? Math.max(1, Math.round((new Date($('#a_end').value) - new Date($('#a_start').value)) / 864e5) + 1) : 1;
    $('#a_hint').textContent = `→ ${n}× ${st.kind === 'story' ? 'Story' : st.kind === 'reel' ? 'Reel' : 'Beitrag'} um ${$('#a_time').value} Uhr` + (st.kind !== 'story' && n > 2 ? ' · Tipp: Feed-Beiträge/Reels lieber 1–2× pro Aktion, täglich besser als Story.' : '');
  };
  chipGroup('a_kind', 'kind', sync); chipGroup('a_content', 'content', () => { st.media = null; st.file = null; sync(); }); chipGroup('a_repeat', 'repeat', sync);
  ['a_start', 'a_end', 'a_time'].forEach(i => ($('#' + i).onchange = sync));
  // Aus einem Sprech-Reel-Skript: alles vorausfüllen (Reel, Originalton, Hook, Caption, morgen 19 Uhr)
  const qs = new URLSearchParams(location.hash.split('?')[1]);
  const talkId = qs.get('sprech');
  let talk = null, hook = null;
  if (talkId) {
    try { talk = JSON.parse(sessionStorage.getItem('nmy_talk') || '[]').find(r => r.id === talkId); } catch { talk = null; }
    if (!talk) talk = ((await api('/api/sprechreels')).reels || []).find(r => r.id === talkId) || null;
  }
  if (talk) {
    hook = talk.hooks.find(x => x.type === qs.get('h')) || talk.hooks[0];
    const press = (id, v, attr = 'v') => view.querySelectorAll(`#${id} .chip`).forEach(c => c.setAttribute('aria-pressed', c.dataset[attr] === v));
    Object.assign(st, { kind: 'reel', content: 'video', repeat: 'einmal', music: 'original' });
    press('a_kind', 'reel'); press('a_content', 'video'); press('a_repeat', 'einmal'); press('a_music', 'original', 't');
    $('#a_title').value = 'Sprech-Reel: ' + talk.title;
    $('#a_vtext').value = hook.text.replace(/_/g, '');
    $('#a_caption').value = talk.fullCaption;
    const d = new Date(Date.now() + 864e5); $('#a_start').value = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    $('#a_time').value = '19:00';
    $('#a_trendinfo').hidden = true; $('#a_origbox').hidden = false;
    $('#a_slot_h').textContent = 'dein Sprech-Video, hochkant';
    view.querySelector('h1').insertAdjacentHTML('afterend', `<div class="card" style="margin:10px 0"><span class="label">Dein Skript · Hook wählen</span>
      <div class="chips" id="a_hooks" style="margin:8px 0">${talk.hooks.map(x => `<button class="chip" data-t="${x.type}" aria-pressed="${x === hook}">${esc(x.label)}${x.best ? ' ★' : ''}</button>`).join('')}</div>
      <b style="display:block;margin:4px 0" id="a_hooksay">„${esc(hook.say)}“</b>
      <ol class="small" style="margin:6px 0 0;padding-left:18px;line-height:1.5">${talk.points.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="small" style="margin-top:6px"><i>Abschluss:</i> ${esc(talk.close)}</p>
      <p class="muted small" style="margin-top:8px">Alles ist schon ausgefüllt: Reel, dein Originalton, Text im Video und Caption. Du wählst nur noch das Video und bestätigst unten.</p></div>`);
    $('#a_hooks').onclick = e => {
      const b = e.target.closest('.chip'); if (!b) return;
      hook = talk.hooks.find(x => x.type === b.dataset.t); view.querySelectorAll('#a_hooks .chip').forEach(c => c.setAttribute('aria-pressed', c === b));
      $('#a_hooksay').textContent = `„${hook.say}“`; $('#a_vtext').value = hook.text.replace(/_/g, ''); behindPrev();
    };
    // Effekt „Text hinter dir“
    const ok = behindSupported();
    $('#a_vtext').closest('.field').insertAdjacentHTML('afterend', `<label class="check" id="a_behindbox" style="background:var(--card);border:1px solid var(--line);margin-top:10px">
      <input type="checkbox" id="a_behind" ${ok ? 'checked' : 'disabled'}><span><b>Text hinter dir</b> (wie in CapCut) – „${esc(talk.big)}“ steht groß hinter dir, der Hook-Text unten bleibt voll lesbar.
      <br><span class="muted small">${ok ? 'Die App prüft jeden Buchstaben: Verdeckst du zu viel, lässt sie das große Wort weg – nie über dein Gesicht.' : 'Dieses Handy kann den Effekt leider nicht (iPhone ab iOS 16.4 nötig).'}</span></span></label>
      <div id="a_bprev" hidden style="margin-top:10px"><img alt="Vorschau" style="width:100%;max-width:260px;border-radius:12px;display:block"><p class="muted small" id="a_bprevtxt" style="margin-top:6px"></p></div>`);
    const bed = trackFor(talk.t, { format: talk.format, approved }), bedName = TRACKS.find(t => t.id === bed)?.name;
    if (MUSIC.some(t => t.id === bed)) $('#a_behindbox').insertAdjacentHTML('afterend', `<label class="check" id="a_bedbox" style="background:var(--card);border:1px solid var(--line);margin-top:10px">
      <input type="checkbox" id="a_bed" checked data-t="${bed}"><span><b>Leise Musik unter deiner Stimme</b> – „${esc(bedName)}“, passend zum Thema. Deine Stimme bleibt voll verständlich.
      <br><audio controls preload="none" src="/musik/${bed}.m4a?v=2" style="width:100%;margin-top:6px"></audio></span></label>`);
    $('#a_behind').onchange = () => behindPrev();
    $('#a_vtext').addEventListener('change', () => behindPrev());
  }
  let prevRun = 0;
  async function behindPrev() {
    const box = $('#a_bprev'); if (!box) return;
    if (!talk || !$('#a_behind').checked || !st.file?.f || st.content !== 'video') { box.hidden = true; return; }
    const run = ++prevRun; box.hidden = false; $('#a_bprevtxt').textContent = 'Vorschau wird erstellt …';
    try {
      const r = await behindPreview(st.file.f, { big: talk.big, hook: $('#a_vtext').value }, 1.5);
      if (run !== prevRun) return;
      box.querySelector('img').src = r.url;
      $('#a_bprevtxt').textContent = r.dropped ? `„${talk.big}“ passt hier nicht lesbar hinter dich – darum wird es weggelassen. Tipp: etwas mehr Abstand und Platz über dem Kopf.` : 'So sieht dein Reel aus (Bild bei Sekunde 1,5).';
    } catch (e) { $('#a_bprevtxt').textContent = 'Vorschau nicht möglich: ' + e.message; }
  }
  sync();

  const slot = $('#a_file').closest('.slot');
  const processVid = async () => {
    const tag = slot.querySelector('.tag') || slot.appendChild(Object.assign(document.createElement('span'), { className: 'tag' }));
    if (st.music === 'original') {
      // Originalton bleibt – Video unverändert
      st.media = { blob: st.file.f, video: true, duration: st.file.duration, original: true };
      tag.textContent = 'mit Originalton';
      const vp = $('#a_vprev'); vp.src = URL.createObjectURL(st.file.f); vp.hidden = false; vp.muted = false;
      return;
    }
    const music = st.music && st.music !== 'trend' ? st.music : null;
    const out = await muteVideo(st.file.f, t => (tag.textContent = t), { music, duration: st.file.duration });
    st.media = { blob: out, video: true, duration: st.file.duration };
    tag.textContent = (music ? 'Musik ✓' : st.music === 'trend' ? 'Trend-Sound in Instagram' : 'ohne Ton ✓');
    const vp = $('#a_vprev'); vp.src = URL.createObjectURL(out); vp.hidden = false;
  };
  const processImg = async () => {
    const out = await correctPhoto(st.file.f, { edit: $('#a_edit').checked, smooth: false, treatment: 'studio' });
    st.media = out;
    slot.querySelectorAll('img,.tag').forEach(n => n.remove());
    slot.insertAdjacentHTML('beforeend', `<img src="${out.preview}" style="object-fit:contain;background:#000" alt=""><span class="tag">${out.original ? 'unbearbeitet' : 'bearbeitet'}</span>`);
  };
  $('#a_file').onchange = async () => {
    const f = $('#a_file').files[0]; if (!f) return;
    slot.querySelectorAll('img,video,.tag').forEach(n => n.remove());
    try {
      if (st.content === 'video') {
        const duration = await new Promise(res => { const v = document.createElement('video'); v.preload = 'metadata'; v.onloadedmetadata = () => res(v.duration); v.onerror = () => res(null); v.src = URL.createObjectURL(f); setTimeout(() => res(null), 8000); });
        if (duration != null && duration < 3) { toast('Instagram nimmt Videos erst ab 3 Sekunden an.'); return; }
        st.file = { f, duration };
        slot.insertAdjacentHTML('beforeend', `<video src="${URL.createObjectURL(f)}" muted playsinline></video><span class="tag">Ton wird entfernt …</span>`);
        await processVid();
        behindPrev();
      } else { st.file = { f }; await processImg(); }
      slot.classList.add('filled');
    } catch (e) { toast('Datei konnte nicht verarbeitet werden: ' + e.message, 7000); }
  };
  $('#a_edit').onchange = () => st.file && st.content === 'bild' && processImg();
  $('#a_music').onclick = async e => {
    const b = e.target.closest('.chip'); if (!b) return;
    st.music = b.dataset.t; view.querySelectorAll('#a_music .chip').forEach(c => c.setAttribute('aria-pressed', c === b));
    $('#a_trendinfo').hidden = st.music !== 'trend';
    $('#a_origbox').hidden = st.music !== 'original';
    if (st.file && st.content === 'video') { try { await processVid(); } catch (er) { toast(er.message); } }
  };
  $('#a_caption').oninput = () => (st.aiCaption = false);
  $('#a_ai').onclick = async () => {
    const btn = $('#a_ai'); btn.disabled = true; btn.textContent = 'Einen Moment …';
    try {
      const details = [$('#a_head').value, $('#a_body').value, $('#a_caption').value].filter(Boolean).join(' · ');
      const r = await post('/api/aktionen/vorschlag', { title: $('#a_title').value, details, kind: st.kind });
      $('#a_caption').value = r.text; st.aiCaption = true;
    } catch (e) { toast(e.message, 7000); }
    btn.disabled = false; btn.textContent = 'Von Gemini vorschlagen lassen';
  };

  $('#a_go').onclick = async () => {
    if (!$('#a_title').value.trim()) return toast('Bitte einen Namen für die Aktion eingeben');
    if (st.content !== 'text' && !st.media) return toast('Bitte zuerst ein Bild oder Video wählen');
    if (st.content === 'text' && !$('#a_head').value.trim()) return toast('Bitte eine Überschrift eingeben');
    if (st.content === 'video' && st.music === 'original' && !$('#a_orig').checked) return toast('Bitte bestätigen, dass im Video keine fremde Musik ohne Lizenz läuft.', 6000);
    if (!$('#a_consent').checked) return toast('Bitte die Einwilligung bestätigen (oder: es sind keine Kundinnen zu sehen – dann trotzdem abhaken).', 6000);
    const btn = $('#a_go'); btn.disabled = true;
    const prog = $('#a_prog'); prog.hidden = false;
    const bar = prog.querySelector('.progress div'), txt = $('#a_progtxt');
    const setP = (p, t) => { bar.style.width = Math.round(p * 100) + '%'; txt.textContent = t; };
    let music0 = null;
    try {
      let media_id = null;
      if (st.content !== 'text') {
        const set = await post('/api/sets', { treatment: 'aktion', note: $('#a_title').value, consent: true });
        if (st.content === 'video') {
          // Text immer einblenden (über die ganze Länge)
          const vt = ($('#a_vtext').value || $('#a_title').value).trim();
          const music = st.music && st.music !== 'trend' && st.music !== 'original' ? st.music : null; music0 = music;
          if (talk && $('#a_behind')?.checked) st.media.blob = await behindVideo(st.file.f, { big: talk.big, hook: vt, duration: st.file.duration, music, keepAudio: st.music === 'original' }, t => setP(0.05, t + ' – bitte App geöffnet lassen'));
          else st.media.blob = await videoWithText(st.file.f, { text: vt, duration: st.file.duration, music, keepAudio: st.music === 'original', top: !!talk }, t => setP(0.05, t));
          if (talk && st.music === 'original' && $('#a_bed')?.checked) st.media.blob = await addMusicBed(st.media.blob, $('#a_bed').dataset.t, st.file.duration, t => setP(0.05, t));
          const r = await uploadVideo(set.id, st.media.blob, st.media.duration, st.media.original ? 'original' : 'auto', p => setP(p * 0.9, `Video wird hochgeladen … ${Math.round(p * 100)} %`));
          media_id = r.id;
        } else {
          setP(0.4, 'Bild wird hochgeladen …');
          const r = await api(`/api/media?set=${set.id}&role=ergebnis&w=${st.media.width}&h=${st.media.height}&edit=${st.media.original ? 'original' : 'licht'}`, { method: 'PUT', body: st.media.blob, headers: { 'content-type': 'image/jpeg' } });
          media_id = r.id;
        }
      }
      setP(0.95, 'Wird eingeplant …');
      const r = await post('/api/aktionen', {
        title: $('#a_title').value, kind: st.kind, content: st.content, media_id,
        text: { headline: $('#a_head').value, body: $('#a_body').value, pill: $('#a_pill').value },
        caption: $('#a_caption').value, aiCaption: st.aiCaption, talk: talk ? { id: talk.id, hook: hook?.type, behind: !!$('#a_behind')?.checked } : null, vtext: st.content === 'video' ? ($('#a_vtext').value || '').trim() : '', manual: st.content === 'video' && st.music === 'trend',
        start: $('#a_start').value, end: $('#a_end').value, time: $('#a_time').value, repeat: st.repeat,
      });
      setP(1, 'Fertig!');
      if (talk) await post('/api/sprechreels/' + talk.id, { done: true }).catch(() => {});
      if (st.content === 'video' && (music0 || $('#a_bed')?.checked)) nextMusic();
      toast(`Aktion eingeplant: ${r.posts}× – du bekommst jeweils eine E-Mail, wenn es online ist.`, 5000);
      setTimeout(() => (location.hash = '#plan'), 900);
    } catch (e) { toast('Fehler: ' + e.message, 7000); btn.disabled = false; }
  };
}


// ---------------- Um Google-Bewertung bitten ----------------
let qrLib = null;
function loadQr() {
  if (!qrLib) qrLib = new Promise((res, rej) => {
    const sc = document.createElement('script');
    sc.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
    sc.onload = () => res(window.qrcode); sc.onerror = () => { qrLib = null; rej(new Error('QR-Code konnte nicht geladen werden')); };
    document.head.appendChild(sc);
  });
  return qrLib;
}
async function qrCanvas(text, size = 600, dark = '#141210', light = '#F1ECE8') {
  const q = (await loadQr())(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(), quiet = 2, cell = Math.floor(size / (n + quiet * 2));
  const c = document.createElement('canvas'); c.width = c.height = cell * (n + quiet * 2);
  const g = c.getContext('2d'); g.fillStyle = light; g.fillRect(0, 0, c.width, c.height); g.fillStyle = dark;
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect((k + quiet) * cell, (r + quiet) * cell, cell, cell);
  return c;
}
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

/** Druckkarte A6 (1240x1748 px ≈ 300 dpi) im NMY-Stil */
async function reviewCard(link) {
  await Promise.all([document.fonts.load('700 80px "Playfair Display"'), document.fonts.load('400 30px Montserrat')]).catch(() => {});
  const W = 1240, H = 1748, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#F1ECE8'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(94,75,66,.45)'; g.lineWidth = 3; g.strokeRect(50, 50, W - 100, H - 100);
  g.textAlign = 'center'; g.fillStyle = '#4A423D';
  g.font = '400 30px Montserrat, Helvetica, Arial'; g.fillText('G O O G L E - B E W E R T U N G', W / 2, 220);
  g.fillStyle = '#141210'; g.font = '700 92px "Playfair Display", Georgia, serif';
  g.fillText('Wie hat es dir', W / 2, 380); g.fillText('gefallen?', W / 2, 490);
  g.fillStyle = '#4A423D'; g.font = '400 36px Montserrat, Helvetica, Arial';
  g.fillText('Ich freue mich über deine ehrliche Bewertung.', W / 2, 590);
  const qr = await qrCanvas(link, 640); g.drawImage(qr, (W - qr.width) / 2, 660);
  g.font = '400 30px Montserrat, Helvetica, Arial'; g.fillText('Code mit der Handy-Kamera scannen', W / 2, 660 + qr.height + 70);
  try { const logo = await loadImg('/icon-512.png'); g.drawImage(logo, W / 2 - 110, H - 330, 220, 220); } catch {}
  return new Promise(r => c.toBlob(r, 'image/png'));
}

async function viewBewertung() {
  const st = await api('/api/settings');
  let G = {}; try { G = JSON.parse(st.google_reviews || '{}'); } catch {}
  let link = st.google_review_url || '';
  const draft = name => `Hallo ${name || ''},\n\nvielen Dank, dass du bei mir warst! 🤍 Ich würde mich sehr über deine ehrliche Bewertung bei Google freuen – für mein kleines Studio ist das eine große Hilfe:\n\n${link || '[Link]'}\n\nLiebe Grüße\nNikita · NMY Cosmetics`;
  view.innerHTML = `
    <p class="label">Google-Bewertungen</p>
    <h1>Um eine <i>Bewertung</i> bitten</h1>
    <p class="lead">Mehr Bewertungen = mehr Vertrauen bei neuen Kundinnen aus der Region.</p>
    <div class="card"><label class="field" style="margin-top:0"><span>Dein Google-Bewertungslink</span><input type="text" id="r_link" value="${esc(link)}" placeholder="https://g.page/r/…/review"></label>
      <p class="muted small">So bekommst du ihn: Google Unternehmensprofil (Google Maps → dein Profil, oder in der Google-Suche „NMY Cosmetics“ → „Profil verwalten“) → <b>„Nach Rezensionen fragen“</b> → Link kopieren.</p>
      <button class="btn sm" id="r_save" style="margin-top:8px">Link speichern</button></div>
    <div id="r_body" ${link ? '' : 'hidden'}>
      <h2>1 · Im Studio <span class="muted small">(empfohlen)</span></h2>
      <div class="card" style="text-align:center"><p class="muted small" style="margin-bottom:10px">Direkt nach dem Termin: Kundin scannt mit der Handy-Kamera und landet sofort beim Bewertungsformular.</p>
        <div id="r_qr" style="display:flex;justify-content:center"></div>
        <div class="row" style="justify-content:center;margin-top:12px"><button class="btn sm primary" id="r_full">Vollbild zeigen</button><button class="btn sm" id="r_card">QR-Karte zum Ausdrucken</button></div></div>
      <h2>2 · Per WhatsApp</h2>
      <div class="card">
        <div class="row" style="gap:10px"><label class="field" style="flex:1;margin:0"><span>Vorname</span><input type="text" id="r_name" placeholder="z. B. Anna"></label>
          <label class="field" style="flex:1.3;margin:0"><span>Handynummer (optional)</span><input type="tel" id="r_tel" placeholder="0176 …"></label></div>
        <label class="field"><span>Nachricht</span><textarea id="r_msg" style="min-height:170px"></textarea></label>
        <label class="check"><input type="checkbox" id="r_ok"><span><b>Die Kundin ist einverstanden</b>, dass ich ihr den Link per WhatsApp schicke. <span class="muted small">(Ohne Einverständnis gilt die Bitte als unerlaubte Werbung.)</span></span></label>
        <button class="btn primary block" id="r_wa">In WhatsApp öffnen</button>
        <p class="muted small" style="margin-top:8px">Ohne Nummer wählst du den Kontakt direkt in WhatsApp aus.</p></div>
      <p class="muted small" style="margin-top:14px">Google-Regeln: Alle Kundinnen fragen – nicht nur zufriedene – und nichts als Gegenleistung anbieten (z. B. keinen Rabatt).</p>
    </div>`;
  const fill = () => { $('#r_msg').value = draft($('#r_name').value.trim()); };
  const renderQr = async () => {
    if (!link) return;
    try { const c = await qrCanvas(link, 520); c.style.width = '240px'; c.style.height = '240px'; $('#r_qr').replaceChildren(c); }
    catch (e) { $('#r_qr').textContent = e.message; }
  };
  fill(); renderQr();
  $('#r_name').oninput = fill;
  $('#r_save').onclick = async () => {
    const v = $('#r_link').value.trim();
    if (!/^https:\/\//.test(v)) return toast('Bitte den kompletten Link einfügen (beginnt mit https://)');
    await post('/api/settings', { google_review_url: v }); link = v; toast('Bewertungslink gespeichert');
    $('#r_body').hidden = false; fill(); renderQr();
  };
  $('#r_full').onclick = async () => {
    const c = await qrCanvas(link, 900);
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:50;background:#F1ECE8;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center';
    ov.innerHTML = '<p class="label" style="justify-content:center">Google-Bewertung</p><h1 style="margin:10px 0 18px">Wie hat es dir <i>gefallen?</i></h1>';
    c.style.width = 'min(80vw,420px)'; c.style.height = 'auto'; ov.appendChild(c);
    ov.insertAdjacentHTML('beforeend', '<p class="muted" style="margin-top:16px">Code mit der Handy-Kamera scannen</p><button class="btn" style="margin-top:22px">Schließen</button>');
    ov.querySelector('button').onclick = () => ov.remove();
    document.body.appendChild(ov);
  };
  $('#r_card').onclick = async () => {
    const blob = await reviewCard(link); const f = new File([blob], 'nmy-bewertungskarte.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] }).catch(() => {});
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); }
    toast('Karte gespeichert – z. B. als A6 ausdrucken.', 5000);
  };
  $('#r_wa').onclick = () => {
    if (!$('#r_ok').checked) return toast('Bitte erst bestätigen, dass die Kundin einverstanden ist.', 5000);
    let tel = $('#r_tel').value.replace(/[^\d+]/g, '');
    if (tel.startsWith('+')) tel = tel.slice(1); else if (tel.startsWith('00')) tel = tel.slice(2); else if (tel.startsWith('0')) tel = '49' + tel.slice(1);
    const url = `https://wa.me/${tel}?text=${encodeURIComponent($('#r_msg').value)}`;
    post('/api/bewertung/angefragt').catch(() => {});
    location.href = url;
  };
}

// ---------------- Kundinnen ----------------
const C_STATUS = { beantwortet: ['beantwortet', 'ok'], pruefen: ['bitte selbst antworten', 'bad'], spam: ['Spam ignoriert', ''], alt: ['vor dem Start', ''], fehler: ['Fehler', 'bad'], geloescht: ['Antwort gelöscht', ''], neu: ['neu', 'wait'] };

const FORMS = [
  { file: 'NMY-Einverstaendniserklaerung-Powder-Brows.pdf', name: 'Einverständniserklärung Brauen', sub: 'Ombre Powder Brows · 5 Seiten' },
  { file: 'NMY-Einverstaendniserklaerung-Lip-Blush.pdf', name: 'Einverständniserklärung Lippen', sub: 'Lip Blush / Aquarell Lips · 5 Seiten' },
  { file: 'NMY-Datenschutzinformation.pdf', name: 'Datenschutzinformation', sub: 'für alle Behandlungen · 2 Seiten' },
];

async function viewKundinnen() {
  view.innerHTML = LOADING;
  const [set, s, comments] = await Promise.all([api('/api/settings'), api('/api/stats'), api('/api/kommentare').catch(() => null)]);
  const k = s.kpi;
  let G = {}; try { G = JSON.parse(set.google_reviews || '{}'); } catch { G = {}; }
  G.reviews = G.reviews || [];
  const shown = (comments || []).filter(c => c.status !== 'alt').sort((a, b) => (b.status === 'pruefen') - (a.status === 'pruefen')).slice(0, 15);
  const autoOn = set.auto_reply !== 'aus';
  view.innerHTML = `
    <p class="label">Kundinnen</p>
    <h1>Alles für deine <i>Kundinnen</i></h1>
    <p class="lead">Buchungsseite, Bewertungen, Kommentare und Buchungen an einem Ort.</p>

    ${secHead('Buchungsseite')}
    <div class="card">
      <div class="row between"><span class="muted small">Dein Link für die Instagram-Bio</span><span class="pill ok">online</span></div>
      <p style="margin:6px 0 10px"><code>${esc(set.bioUrl)}</code></p>
      <div class="mini-kpis"><span><b>${k.clicks30}</b>Klicks auf „Termin buchen“</span><span><b>${k.whatsapp30}</b>Klicks auf WhatsApp</span></div>
      <p class="muted small" style="margin-top:10px">Letzte 30 Tage. In Instagram unter „Profil bearbeiten → Links“ eintragen.</p>
      <div class="row" style="margin-top:10px"><button class="btn sm" data-copy="${esc(set.bioUrl)}">Link kopieren</button><a class="btn sm" href="${esc(set.bioUrl)}" target="_blank" rel="noopener">Ansehen</a></div></div>

    ${secHead('Formulare')}
    <div class="card">
      ${FORMS.map(f => `<div class="row between" style="padding:8px 0;border-bottom:1px solid var(--line, #E6E3DE)"><span><b>${f.name}</b><br><span class="muted small">${f.sub}</span></span>
        <span class="row" style="gap:6px;flex:none"><a class="btn sm" href="${file('formulare/' + f.file)}" target="_blank" rel="noopener">Öffnen</a><button class="btn sm" data-form="${f.file}">Senden</button></span></div>`).join('')}
      <p class="muted small" style="margin-top:10px">Tipp: Schick der Kundin die Einverständniserklärung und die Datenschutzinformation schon mit der Terminbestätigung. So hat sie genug Bedenkzeit, und das stärkt deine Absicherung. Unterschrieben wird erst im Studio.</p></div>

    ${secHead('Google-Bewertungen')}
    <div class="card">
      ${G.reviews.length
        ? `<p><span class="stars">${'★'.repeat(Math.round(parseFloat(String(G.rating || 5).replace(',', '.')) || 5))}</span> <b>${esc(G.rating || '5,0')}</b> · ${esc(G.count || G.reviews.length)} Bewertungen</p><p class="muted small">${G.reviews.length} davon werden auf deiner Buchungsseite gezeigt.</p>`
        : '<p class="muted small">Noch keine Bewertungen auf deiner Buchungsseite. Trag unten deine echten Google-Bewertungen ein – sie erscheinen dann animiert auf der Seite.</p>'}
      ${set.reviewRequests ? `<p class="muted small" style="margin-top:4px">${set.reviewRequests}× per WhatsApp angefragt.</p>` : ''}
      <a class="btn primary block" href="#bewertung" style="margin-top:12px">Kundin um Bewertung bitten</a>
      <details class="more" id="greviews"><summary>Bewertungen auf der Buchungsseite pflegen</summary>
        <p class="muted small" style="margin-top:10px">Bitte nur echte Bewertungen unverändert aus deinem Google-Profil übernehmen (Name wie bei Google, z. B. „Anna K.“).</p>
        <label class="field"><span>Link zu deinem Google-Profil</span><input type="text" id="g_url" placeholder="https://g.page/… oder Google-Maps-Link"></label>
        <div class="row" style="gap:10px"><label class="field" style="flex:1;margin:0"><span>Gesamtnote</span><input type="text" id="g_rating" inputmode="decimal" placeholder="5,0"></label>
          <label class="field" style="flex:1;margin:0"><span>Anzahl</span><input type="number" id="g_count" placeholder="12"></label></div>
        <div id="g_list" style="margin-top:14px"></div>
        <div class="row" style="margin-top:10px"><button class="btn sm" id="g_add">+ Bewertung</button><button class="btn sm primary" id="g_save">Speichern</button><a class="btn sm" href="${esc(set.bioUrl)}/#bewertungen" target="_blank" rel="noopener">Ansehen</a></div>
      </details></div>

    ${secHead('Kommentare')}
    <div class="card">
      <div class="row between"><span class="small"><span class="dot ${autoOn ? 'ok' : ''}" style="display:inline-block;margin-right:6px"></span>Auto-Antworten ${autoOn ? 'an · 12 + 19 Uhr' : 'aus'}</span><a class="small muted" href="#einstellungen?offen=automatik">ändern</a></div>
      ${comments == null ? '<p class="muted small" style="margin-top:10px">Kommentare konnten nicht geladen werden.</p>'
        : shown.length ? `<ul class="list" style="margin-top:6px">${shown.map(c => `<li style="display:block"><div class="row between"><b>@${esc(c.username)}</b><span class="badge ${(C_STATUS[c.status] || ['', ''])[1]}">${(C_STATUS[c.status] || [c.status])[0]}</span></div>
          <p class="small" style="margin-top:4px">${esc(c.text)}</p>${c.reply_text ? `<p class="small muted" style="margin-top:6px">↳ ${esc(c.reply_text)}</p>` : ''}
          ${c.status === 'beantwortet' && c.reply_id ? `<button class="btn sm" data-delrep="${c.id}" style="margin-top:6px">Antwort löschen</button>` : ''}</li>`).join('')}</ul>`
        : '<p class="empty">Neue Kommentare unter deinen Beiträgen erscheinen hier – mit den automatischen Antworten.</p>'}</div>

    ${secHead('Buchungen')}
    <div class="card">
      <button class="btn primary block" id="wa">+ Buchung eintragen</button>
      <p class="muted small" style="margin-top:8px">Treatwell-Buchungen kommen automatisch über Gmail. WhatsApp- und Telefon-Buchungen hier eintragen, damit die Auswertung stimmt.</p>
      ${s.recentBookings.length ? `<ul class="list" style="margin-top:6px">${s.recentBookings.map(b => `<li><span>${esc(b.treatment || 'Behandlung unbekannt')}<br><span class="muted small">${esc(b.when)} · ${esc(b.source)}${b.status === 'storniert' ? ' · storniert' : ''}</span></span>${b.source !== 'treatwell' ? `<button class="btn sm" data-del="${b.id}">Entfernen</button>` : ''}</li>`).join('')}</ul>` : ''}</div>`;

  view.querySelectorAll('[data-copy]').forEach(b => (b.onclick = () => navigator.clipboard.writeText(b.dataset.copy).then(() => toast('Link kopiert'))));
  // Formular als PDF teilen (z. B. per WhatsApp an die Kundin) – sonst herunterladen
  view.querySelectorAll('[data-form]').forEach(b => (b.onclick = async () => {
    try {
      const blob = await (await fetch(file('formulare/' + b.dataset.form))).blob();
      const f = new File([blob], b.dataset.form, { type: 'application/pdf' });
      if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] });
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); toast('PDF gespeichert'); }
    } catch (e) { if (e.name !== 'AbortError') toast('PDF konnte nicht geladen werden'); }
  }));
  $('#wa').onclick = quickBooking;
  view.querySelectorAll('[data-del]').forEach(b => (b.onclick = async () => { if (!confirm('Diese Buchung entfernen?')) return; await api('/api/bookings/' + b.dataset.del, { method: 'DELETE' }); route(); }));
  view.querySelectorAll('[data-delrep]').forEach(b => (b.onclick = async () => { if (!confirm('Diese automatische Antwort auf Instagram löschen?')) return; try { await api('/api/kommentare/' + b.dataset.delrep + '/antwort', { method: 'DELETE' }); toast('Antwort gelöscht'); route(); } catch (e) { toast(e.message, 6000); } }));

  // Google-Bewertungen bearbeiten
  $('#g_url').value = G.url || ''; $('#g_rating').value = G.rating || ''; $('#g_count').value = G.count || '';
  const gRow = (r = {}) => `<div class="card g_r" style="margin:8px 0;padding:12px;background:#fff">
      <div class="row" style="gap:8px"><input type="text" class="g_name" placeholder="Name (wie bei Google)" value="${esc(r.name || '')}" style="flex:2">
      <select class="g_stars" style="flex:1">${[5, 4, 3, 2, 1].map(x => `<option ${(+r.stars || 5) === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
      <input type="text" class="g_date" placeholder="Datum, z. B. vor 2 Monaten" value="${esc(r.date || '')}" style="margin-top:8px">
      <textarea class="g_text" placeholder="Bewertungstext (unverändert)" style="min-height:80px;margin-top:8px">${esc(r.text || '')}</textarea>
      <button class="btn sm g_del" style="margin-top:6px">Entfernen</button></div>`;
  const gCollect = () => { G.reviews = [...$('#g_list').querySelectorAll('.g_r')].map(c => ({ name: c.querySelector('.g_name').value.trim(), stars: +c.querySelector('.g_stars').value, date: c.querySelector('.g_date').value.trim(), text: c.querySelector('.g_text').value.trim() })); };
  const gRender = () => { $('#g_list').innerHTML = G.reviews.map(gRow).join(''); $('#g_list').querySelectorAll('.g_del').forEach((b, i) => (b.onclick = () => { gCollect(); G.reviews.splice(i, 1); gRender(); })); };
  gRender();
  $('#g_add').onclick = () => { gCollect(); G.reviews.push({ stars: 5 }); gRender(); };
  $('#g_save').onclick = async () => {
    gCollect();
    const data = { url: $('#g_url').value.trim(), rating: $('#g_rating').value.trim(), count: $('#g_count').value.trim(), reviews: G.reviews.filter(r => r.text) };
    try { await post('/api/settings', { google_reviews: JSON.stringify(data) }); toast(`Gespeichert – ${data.reviews.length} Bewertungen auf deiner Buchungsseite`); } catch (e) { toast(e.message); }
  };
}


// ---------------- Plan ----------------
const KIND = { carousel: 'Karussell', story: 'Story', reel: 'Reel', image: 'Bild' };
const STATUS = { render: ['wird erstellt', 'wait'], geplant: ['geplant', ''], bereit: ['bereit – Trend-Sound wählen', 'wait'], veroeffentlicht: ['online', 'ok'], fehler: ['Fehler', 'bad'], pausiert: ['pausiert', 'wait'] };

function postCard(p) {
  const [st, cls] = STATUS[p.status] || [p.status, ''];
  const media = p.video ? `<video src="${file(p.video)}" muted playsinline controls preload="none"${p.assets[0] ? ` poster="${file(p.assets[0])}"` : ''}></video>` : p.assets.map(k => `<img src="${file(k)}" loading="lazy" alt="">`).join('');
  const iso = p.published_at || p.scheduled_at;
  const th = p.assets[0] ? `<img src="${file(p.assets[0])}" alt="" loading="lazy">` : '';
  const open = ['bereit', 'fehler'].includes(p.status) ? ' open' : '';
  return `<article class="post compact${open}" data-id="${p.id}">
    <div class="head" data-toggle><span class="th">${th}</span><span class="tx"><span class="label">${KIND[p.kind] || p.kind}${p.aktion ? ' · Aktion „' + esc(p.aktion) + '“' : p.treatment ? ' · ' + esc(p.treatment) : ''}</span><b>${iso ? berlinTime(iso) + ' Uhr' : esc(p.published || p.when || '')}</b></span><span class="badge ${cls}">${st}</span>${ico('chev', 'chev')}</div>
    <div class="body">
    ${media ? `<div class="strip">${media}</div>` : p.status === 'render' ? '<p class="muted small" style="padding:0 14px 12px">Bilder werden gerade erstellt …</p>' : ''}
    ${p.error ? `<p class="err">${esc(p.error)}</p>` : ''}
    ${p.kind !== 'story' ? `<details><summary>Caption ${p.status === 'veroeffentlicht' ? 'ansehen' : 'ansehen / ändern'}</summary>
      ${p.status === 'veroeffentlicht' ? `<pre class="ai">${esc(p.caption)}</pre>` : `<textarea data-cap>${esc(p.caption)}</textarea><button class="btn sm" data-act="caption" style="margin-top:8px">Caption speichern</button>`}</details>` : ''}
    <div class="actions">${p.status === 'veroeffentlicht'
      ? (p.permalink ? `<a class="btn sm" href="${esc(p.permalink)}" target="_blank" rel="noopener">Auf Instagram ansehen</a>` : '') +
        (p.kind !== 'story' && p.ig_media_id ? repostButtons(p.ig_media_id, p.permalink) : '')
      : p.manual ? `<button class="btn sm primary" data-act="teilen">In Instagram öffnen</button>${p.assets[0] ? '<button class="btn sm" data-act="cover">Startbild speichern</button>' : ''}<button class="btn sm" data-act="ist-online">Ist online ✓</button><button class="btn sm" data-act="loeschen">Löschen</button>
         <div class="card" style="width:100%;margin:4px 0 0;padding:12px"><p class="small"><b>So postest du (ca. 1 Min.):</b></p><ol class="small" style="padding-left:18px;margin-top:4px">
           ${p.kind === 'story' ? `<li>„In Instagram öffnen“ → <b>Story</b> wählen. Stories haben keine Caption – der Text ist schon im Video.</li>
           <li>Musik-Sticker wählen: ✅ Meta Sound Collection / ruhige Instrumentals ohne bekannten Interpreten · ❌ keine Chart-Hits.</li>
           <li>Optional: Link-Sticker „Termin buchen“ mit dem Link aus deiner Bio.</li>` : `<li>„In Instagram öffnen“ → Reel wählen. Die Caption ist schon kopiert.</li>
           ${p.assets[0] ? '<li>Titelbild: „Startbild speichern“ und in Instagram unter „Titelbild bearbeiten“ auswählen.</li>' : ''}
           <li>Musik wählen: ✅ Meta Sound Collection / ruhige Instrumentals ohne bekannten Interpreten · ❌ keine Chart-Hits, kein „Originalton“ anderer Accounts.</li>
           <li>Caption einfügen.${p.ai ? ' <b>Wichtig: unter „Erweiterte Einstellungen“ den Haken „Mit KI erstellt“ setzen.</b>' : ''}</li>`}
           <li>Posten und hier „Ist online ✓“ tippen.</li></ol>
           <p class="muted small" style="margin-top:6px">Das Video mit diesem Sound nur auf Instagram nutzen (nicht TikTok/Website).</p></div>`
      : `<button class="btn sm" data-act="jetzt">Jetzt posten</button>
         ${p.status === 'pausiert' || p.status === 'fehler' ? '<button class="btn sm" data-act="fortsetzen">Fortsetzen</button>' : '<button class="btn sm" data-act="pausieren">Pausieren</button>'}
         <button class="btn sm" data-act="loeschen">Löschen</button>`}</div>
    </div>
  </article>`;
}

function repostButtons(igId, permalink) {
  return `<span class="small muted" style="width:100%;margin-top:4px">In Story teilen:</span>
    <button class="btn sm" data-repost="${igId}" data-when="jetzt">Jetzt</button>
    <button class="btn sm" data-repost="${igId}" data-when="spaeter">Nächster Story-Platz</button>
    ${permalink ? `<a class="btn sm" href="${esc(permalink)}" target="_blank" rel="noopener" data-sticker>Mit Link-Sticker</a>` : ''}`;
}

function bindRepost(root = view) {
  root.querySelectorAll('[data-repost]').forEach(b => (b.onclick = async e => {
    e.stopPropagation();
    if (b.dataset.when === 'jetzt' && !confirm('Diesen Beitrag jetzt in deiner Story teilen? (geht in ca. 2–15 Minuten online)')) return;
    b.disabled = true;
    try { const r = await post('/api/repost', { ig_media_id: b.dataset.repost, when: b.dataset.when }); toast(b.dataset.when === 'jetzt' ? 'Story wird erstellt und gleich geteilt.' : 'Story eingeplant – siehe Plan.'); }
    catch (er) { toast(er.message, 6000); b.disabled = false; }
  }));
  root.querySelectorAll('[data-sticker]').forEach(a => (a.onclick = () => toast('In Instagram: ✈️ antippen → „Zur Story hinzufügen“ → teilen.', 7000)));
}

function bindPostCards() {
  bindRepost();
  view.querySelectorAll('.post').forEach(card => {
    card.onclick = async e => {
      if (e.target.closest('[data-toggle]')) { card.classList.toggle('open'); return; }
      const act = e.target.closest('[data-act]')?.dataset.act; if (!act) return;
      const id = card.dataset.id;
      try {
        if (act === 'cover') {
          const p = (await api('/api/posts?scope=kommend')).find(x => x.id === id);
          const blob = await (await fetch(file(p.assets[0]))).blob();
          const f = new File([blob], 'nmy-startbild.jpg', { type: 'image/jpeg' });
          if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] });
          else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); }
          toast('In Instagram beim Reel: „Titelbild bearbeiten“ → „Aus Aufnahmen hinzufügen“ → dieses Bild wählen.', 8000);
          return;
        }
        if (act === 'teilen') {
          const p = (await api('/api/posts?scope=kommend')).find(x => x.id === id);
          const story = p.kind === 'story';
          if (!story) await navigator.clipboard.writeText(p.caption || '').catch(() => {});
          toast('Video wird vorbereitet …');
          const blob = await (await fetch(file(p.video))).blob();
          const f = new File([blob], 'nmy-reel.mp4', { type: 'video/mp4' });
          if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); }
          else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = 'nmy-reel.mp4'; a.click(); toast(story ? 'Video gespeichert – jetzt in Instagram als Story hochladen.' : 'Video gespeichert – jetzt in Instagram hochladen. Caption ist kopiert.', 6000); }
          return;
        }
        if (act === 'loeschen') { if (!confirm('Diesen Beitrag wirklich löschen?')) return; await api(`/api/posts/${id}`, { method: 'DELETE' }); }
        else if (act === 'caption') await api(`/api/posts/${id}`, { method: 'PATCH', body: JSON.stringify({ caption: card.querySelector('[data-cap]').value }) });
        else {
          if (act === 'jetzt' && !confirm('Jetzt sofort veröffentlichen? (innerhalb der nächsten 15 Minuten)')) return;
          if (act === 'ist-online' && !confirm('Hast du das Video in Instagram gepostet?')) return;
          await api(`/api/posts/${id}`, { method: 'PATCH', body: JSON.stringify({ action: act }) });
        }
        toast('Gespeichert'); route();
      } catch (er) { toast(er.message); }
    };
  });
}

async function viewPlan() {
  const scope = new URLSearchParams(location.hash.split('?')[1]).get('scope') || 'kommend';
  const seg = `<nav class="seg">${[['kommend', 'Kommend'], ['online', 'Veröffentlicht'], ['aktionen', 'Aktionen']].map(([k, l]) => `<a href="#plan?scope=${k}" aria-current="${k === scope}">${l}</a>`).join('')}</nav>`;
  const headHtml = `<p class="label">Redaktionsplan</p><h1>Dein <i>Plan</i></h1>${seg}`;
  view.innerHTML = headHtml + LOADING;
  const fmtD = d => d.split('-').reverse().join('.');

  if (scope === 'aktionen') {
    const aktionen = await api('/api/aktionen');
    view.innerHTML = headHtml + `
      <p class="lead">Eigene Aktionen laufen zusätzlich zum normalen Plan – z. B. täglich eine Story bis Sonntag.</p>
      <a class="btn primary block" href="#aktion">+ Neue Aktion planen</a>
      ${aktionen.length ? aktionen.map(a => `<div class="card"><div class="row between"><span class="label">${{ story: 'Story', post: 'Beitrag', reel: 'Reel' }[a.kind]} · ${a.time} Uhr</span><span class="badge ${a.offen ? 'wait' : 'ok'}">${a.offen ? 'läuft' : 'abgeschlossen'}</span></div>
          <h3 class="ctitle">${esc(a.title)}</h3>
          <p class="muted small">${a.start_date === a.end_date ? fmtD(a.start_date) : fmtD(a.start_date) + ' – ' + fmtD(a.end_date)} · ${a.online} online · ${a.offen} geplant${a.naechster ? '<br>Nächster Termin: ' + esc(a.naechster) : ''}</p>
          ${a.offen ? `<button class="btn sm" data-end="${a.id}" style="margin-top:10px">Aktion beenden</button>` : ''}</div>`).join('')
        : '<div class="card empty">Noch keine eigenen Aktionen.</div>'}`;
    view.querySelectorAll('[data-end]').forEach(b => (b.onclick = async () => {
      if (!confirm('Aktion beenden? Alle noch nicht veröffentlichten Termine dieser Aktion werden gelöscht.')) return;
      const r = await api('/api/aktionen/' + b.dataset.end, { method: 'DELETE' }); toast(`Aktion beendet – ${r.removed} Termine entfernt`); route();
    }));
    return;
  }

  const posts = await api('/api/posts?scope=' + scope);
  const field = scope === 'kommend' ? 'scheduled_at' : 'published_at';
  const groups = groupByDay(posts, field);
  view.innerHTML = headHtml + `
    ${scope === 'kommend' ? '<p class="lead">Feed 5× pro Woche (Mo, Di, Mi, Fr, So abends), Stories täglich. Alles geht automatisch online – du bekommst jeweils eine E-Mail.</p>' : '<p class="lead">Was schon auf Instagram ist. Jeden Beitrag kannst du mit einem Tipp in deiner Story teilen.</p>'}
    ${groups.length ? groups.map(g => `<div class="day">${g.label}<span>${g.items.length}</span></div>${g.items.map(postCard).join('')}`).join('') : '<div class="card empty">Hier ist noch nichts.</div>'}
    ${scope === 'kommend' ? '<button class="btn block" id="fill" style="margin-top:14px">Nächste 7 Tage automatisch auffüllen</button>' : `${secHead('Alle Beiträge auf Instagram')}<p class="muted small">Auch ältere Beiträge kannst du in der Story teilen.</p><div id="igmedia">${LOADING}</div>`}`;
  bindPostCards();
  if ($('#fill')) $('#fill').onclick = async () => { const r = await post('/api/plan/auffuellen'); toast(`${r.made} Beiträge ergänzt`); setTimeout(route, 1500); };
  if (scope === 'online') {
    const list = await api('/api/instagram/beitraege').catch(() => []);
    if (!$('#igmedia')) return;
    $('#igmedia').innerHTML = list.length ? list.map(m => `<article class="post"><div class="head" style="gap:12px;justify-content:flex-start">
        ${m.thumb ? `<img src="${esc(m.thumb)}" alt="" style="width:64px;height:80px;object-fit:cover;border-radius:6px;flex:none" loading="lazy" referrerpolicy="no-referrer">` : ''}
        <div><span class="label">${/VIDEO|REELS/.test(m.product_type || m.media_type) ? 'Reel' : m.media_type === 'CAROUSEL_ALBUM' ? 'Karussell' : 'Beitrag'} · ${new Date(m.ts).toLocaleDateString('de-DE')}</span><br><span class="small">${esc(m.title || '')}</span>${m.reposts ? `<br><span class="badge ok">${m.reposts}× in Story geteilt</span>` : ''}</div></div>
        <div class="actions">${repostButtons(m.id, m.permalink)}</div></article>`).join('')
      : '<div class="card empty">Erscheint nach der nächsten Instagram-Synchronisierung.</div>';
    bindRepost($('#igmedia'));
  }
  if (posts.some(p => p.status === 'render')) setTimeout(() => location.hash.startsWith('#plan') && !location.hash.includes('aktionen') && route(), 8000);
}

// ---------------- Analyse ----------------
async function viewAnalyse() {
  view.innerHTML = LOADING;
  const s = await api('/api/stats');
  const k = s.kpi;
  const max = Math.max(1, ...s.perWeek.map(w => Math.max(w.bookings, w.clicks)));
  const last = kind => s.insights.find(i => i.kind === kind);
  view.innerHTML = `<p class="label">Auswertung</p><h1>Was bringt <i>Buchungen?</i></h1>
    <div class="kpis">
      <div class="kpi"><span class="label">Buchungen · 30 T.</span><b>${k.bookings30}</b><span class="small muted">Startwert ca. ${k.baseline.toLocaleString('de-DE')}</span></div>
      <div class="kpi"><span class="label">davon Treatwell</span><b>${k.treatwell30}</b><span class="small muted">${k.other30} WhatsApp/sonstige</span></div>
      <div class="kpi"><span class="label">Klicks „Buchen“</span><b>${k.clicks30}</b><span class="small muted">${k.whatsapp30} × WhatsApp</span></div>
      <div class="kpi"><span class="label">Stornos</span><b>${k.cancelled30}</b><span class="small muted">letzte 30 Tage</span></div>
    </div>
    <div class="card"><span class="label">Letzte 12 Wochen</span>
      <div class="bars">${s.perWeek.map(w => `<div class="col" title="Woche ab ${w.week}: ${w.bookings} Buchungen, ${w.clicks} Klicks, ${w.posts} Beiträge">
        <div class="c" style="height:${(w.clicks / max) * 100}%"></div><div class="b" style="height:${(w.bookings / max) * 100}%"></div><small>${w.week.slice(8, 10)}.${w.week.slice(5, 7)}</small></div>`).join('')}</div>
      <div class="legend"><span><i style="background:var(--ink)"></i>Buchungen</span><span><i style="background:#B9A79B"></i>Buchungs-Klicks</span></div></div>

    <h2>Beiträge & Buchungen danach</h2>
    <div class="card"><p class="muted small" style="margin-bottom:6px">Buchungen innerhalb von 72 Stunden nach Veröffentlichung.</p>
      ${s.attribution.length ? `<ul class="list">${s.attribution.map(a => `<li><span>${esc(a.title || KIND[a.kind])}<br><span class="muted small">${esc(a.published)} · ${a.reach != null ? a.reach + ' Reichweite · ' + (a.saved ?? 0) + ' gespeichert' : 'Zahlen folgen'}</span></span><b>${a.bookings72h}</b></li>`).join('')}</ul>` : '<p class="empty">Sobald Beiträge online sind, siehst du hier, welche Buchungen auslösen.</p>'}</div>

    <h2>Top-Beiträge auf Instagram</h2>
    <div class="card">${s.top.length ? `<ul class="list">${s.top.map(t => `<li><a href="${esc(t.permalink)}" target="_blank" rel="noopener">${esc(t.title || t.type)}</a><span class="muted small" style="text-align:right">${t.reach} Reichw.<br>${t.saved ?? 0} gesp. · ${t.shares ?? 0} geteilt</span></li>`).join('')}</ul>
      ${s.bestSlots.length ? `<p class="small" style="margin-top:10px">Beste Zeiten bisher: ${s.bestSlots.map(b => `<b>${esc(b.slot)}</b> (Ø ${b.avgReach})`).join(', ')}</p>` : ''}` : '<p class="empty">Erscheint nach der Instagram-Verbindung (Zahlen werden täglich geholt).</p>'}
      <button class="btn sm" id="sync" style="margin-top:10px">Zahlen jetzt aktualisieren</button></div>

    <h2>Claude-Analyse <span class="muted small">(jeden Sonntag automatisch)</span></h2>
    <div class="card">${last('analyse') ? `<pre class="ai">${esc(last('analyse').content)}</pre><p class="muted small">Stand: ${esc(last('analyse').created_at)}</p>` : '<p class="muted">Noch keine Analyse.</p>'}
      <p class="muted small" style="margin-top:10px">Claude wertet jeden Sonntagabend alle Beiträge, Stories, Klicks und Buchungen aus und stellt die Planung für die nächste Woche danach ein.</p></div>

    <h2>Trend-Radar <span class="muted small">(montags automatisch)</span></h2>
    <div class="card">${last('trends') ? `<pre class="ai">${esc(last('trends').content)}</pre><p class="muted small">Stand: ${esc(last('trends').created_at)}</p>` : '<p class="muted">Noch keine Trends abgerufen.</p>'}
      <button class="btn sm" id="tr" style="margin-top:10px">Trends jetzt abrufen</button></div>

    <p class="muted small" style="margin-top:18px">Buchungen eintragen und Kommentare findest du unter <a href="#kundinnen">Kundinnen</a>.</p>`;
  const busy = (btn, fn) => async () => { btn.disabled = true; btn.textContent = 'Einen Moment …'; try { await fn(); route(); } catch (e) { toast(e.message, 6000); btn.disabled = false; } };
  $('#sync').onclick = busy($('#sync'), () => post('/api/instagram/sync'));

  $('#tr').onclick = busy($('#tr'), () => post('/api/trends'));
}

// ---------------- Einstellungen ----------------
async function viewSettings() {
  view.innerHTML = LOADING;
  const [s, ig, st] = await Promise.all([api('/api/settings'), api('/api/instagram'), api('/api/storage')]);
  const q = new URLSearchParams(location.hash.split('?')[1]);
  if (q.get('ig') === 'ok') toast('Instagram ist verbunden!');
  if (q.get('ig') === 'fehler') toast('Instagram-Verbindung fehlgeschlagen: ' + (q.get('grund') || 'bitte Werte prüfen'), 9000);
  const open = q.get('offen') || (q.get('ig') ? 'verbindungen' : '');
  const pill = (ok, t) => `<span class="pill ${ok ? 'ok' : 'wait'}">${t}${ok ? ' ✓' : ''}</span>`;
  const approved = (s.music_approved || '').split(',').filter(Boolean);
  const group = (id, icon, title, sub, body) => `<details class="group" data-g="${id}" ${open === id ? 'open' : ''}>
      <summary><span class="icw">${ico(icon)}</span><span class="tx"><b>${title}</b>${sub}</span>${ico('chev', 'chev')}</summary>
      <div class="gbody">${body}</div></details>`;
  const toggle = (id, on, t, d) => `<label class="check plain"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><span><b>${t}</b><br><span class="muted small">${d}</span></span></label>`;

  view.innerHTML = `<p class="label">Einstellungen</p><h1>Alles <i>im Griff</i></h1>
    <p class="lead">Einmal einrichten – danach läuft alles von selbst.</p>

    ${group('verbindungen', 'plug', 'Verbindungen', `<span class="pills">${pill(ig.connected, 'Instagram')}${pill(!!s.gemini_key, 'Gemini')}${pill(!!s.gmailSeen, 'Gmail')}</span>`, `
      <h3>Instagram</h3>
      ${ig.connected
        ? `<p class="small">Verbunden mit <b>@${esc(ig.username)}</b>. Der Zugang wird automatisch erneuert.</p><a class="btn sm" href="/auth/instagram/start" style="margin-top:10px">Neu verbinden</a>`
        : `<p class="muted small">Aus deiner Meta-App (developers.facebook.com) diese drei Werte eintragen, speichern und verbinden.</p>
          <label class="field"><span>App-ID</span><input type="text" id="fb_app_id" value="${esc(s.fb_app_id)}" inputmode="numeric" placeholder="z. B. 981999657900172"></label>
          <label class="field"><span>App-Geheimcode</span><input type="password" id="fb_app_secret" value="${esc(s.fb_app_secret)}" placeholder="App-Einstellungen → Allgemein"></label>
          <label class="field"><span>Konfigurations-ID</span><input type="text" id="ig_config_id" value="${esc(s.ig_config_id)}" inputmode="numeric" placeholder="z. B. 2179351419361619"></label>
          <p class="muted small">Weiterleitungs-URL (bei Meta eintragen):<br><code>${esc(s.igRedirect)}</code></p>
          <div class="row" style="margin-top:10px"><button class="btn sm" data-save="fb_app_id,fb_app_secret,ig_config_id">Speichern</button><a class="btn sm primary" href="/auth/instagram/start">Mit Instagram verbinden</a></div>
          <details class="more"><summary>Alternative: Zugriffstoken direkt eintragen</summary>
            <p class="muted small" style="margin:8px 0">Falls die Anmeldung über Facebook nicht klappt: In Meta bei „2. Zugriffstokens generieren“ dein Konto hinzufügen, den angezeigten Token kopieren und hier einfügen.</p>
            <textarea id="ig_token_manual" style="min-height:90px" placeholder="Token hier einfügen"></textarea>
            <button class="btn sm primary" id="ig_token_save" style="margin-top:8px">Token prüfen & verbinden</button></details>`}
      <h3>Gemini <span class="muted small">(Texte, Trends, Analyse)</span></h3>
      <p class="muted small">Kostenloser Schlüssel von aistudio.google.com → „Get API key“. Kundinnen-Fotos werden nie an Gemini geschickt.</p>
      <label class="field"><span>Gemini API-Schlüssel</span><input type="password" id="gemini_key" value="${esc(s.gemini_key)}"></label>
      <button class="btn sm" data-save="gemini_key">Speichern</button>
      <h3>Gmail <span class="muted small">(Treatwell-Buchungen & E-Mails)</span></h3>
      ${s.gmailSeen ? `<p class="small">Verbunden – zuletzt gemeldet ${esc(dayLabel(s.gmailSeen, false))}, ${berlinTime(s.gmailSeen)} Uhr.</p>` : '<p class="muted small">Noch nicht eingerichtet. Einmalig am Computer, ca. 3 Minuten:</p>'}
      <ol class="steps" style="margin-top:10px">
        <li><b>script.google.com</b> öffnen → „Neues Projekt“.</li>
        <li>Alles löschen und diesen Code einfügen: <button class="btn sm" data-copy-code>Code kopieren</button></li>
        <li>Speichern, oben die Funktion <b>einrichten</b> auswählen → „Ausführen“ → Zugriff erlauben.</li>
        <li>Fertig: Treatwell-Buchungen erscheinen automatisch, und du bekommst eine E-Mail, sobald etwas online ist.</li></ol>
      <details class="more"><summary>Code ansehen</summary><pre class="code">${esc(s.appsScript)}</pre></details>`)}

    ${group('automatik', 'auto', 'Automatik', `<span class="muted small">Story-Reposts ${s.auto_repost === '0' ? 'aus' : 'an'} · Kommentar-Antworten ${s.auto_reply === 'aus' ? 'aus' : 'an'}</span>`, `
      ${toggle('auto_repost', s.auto_repost !== '0', 'Neue Beiträge automatisch in der Story teilen', 'Jeder neue Feed-Beitrag oder jedes neue Reel wird am nächsten Tag als „Neu im Feed“-Story geteilt.')}
      ${toggle('auto_reply', s.auto_reply !== 'aus', 'Kommentare automatisch beantworten', '2× täglich (12 und 19 Uhr). Kurz, persönlich, in Du-Form – Fragen werden auf den Link in der Bio gelenkt. Kritik und heikle Themen beantwortet die App nicht, du bekommst stattdessen eine Nachricht. Alle Antworten siehst du unter „Kundinnen“.')}`)}

    ${group('musik', 'music', 'Musik', `<span class="muted small">${approved.length} von ${TRACKS.length} Titeln freigegeben</span>`, `
      <p class="muted small" style="margin-top:12px">Eigens für NMY komponiert, frei von fremden Rechten – ${TRACKS.length} Titel: oben Trend-Pop (Disco, Amapiano, Afrobeats, Reggaeton …), darunter ruhigere Stücke. Die App wählt automatisch einen passenden zum Thema und wechselt ab. Nur freigegebene Titel werden genutzt.</p>
      ${TRACKS.map((t, i) => `${i === 0 ? '<p class="label" style="margin-top:16px">Trend-Pop</p>' : !t.trend && TRACKS[i - 1].trend ? '<p class="label" style="margin-top:22px">Ruhig & elegant</p>' : ''}<div style="margin:14px 0"><div class="row between"><span class="small"><b>${t.name}</b><br><span class="muted">${t.mood}</span></span>
        <label class="small" style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-track="${t.id}" ${approved.includes(t.id) ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--ink)">freigegeben</label></div>
        <audio controls preload="none" src="/musik/${t.id}.m4a?v=2" style="width:100%;margin-top:6px"></audio></div>`).join('')}
      <p class="muted small">Trend-Musik: beim Video-Upload „Trend-Sound in Instagram“ wählen und den Sound dort selbst aussuchen.</p>`)}

    ${group('konto', 'user', 'Konto & Kosten', `<span class="muted small">0 € · ${(st.used / 1024 ** 3).toLocaleString('de-DE', { maximumFractionDigits: 1 })} von 8 GB Speicher</span>`, `
      <h3>Kosten</h3>
      <p class="small"><b>0 €</b> – alles läuft im kostenlosen Tarif.</p>
      <p class="muted small">Speicher: ${(st.used / 1024 ** 3).toLocaleString('de-DE', { maximumFractionDigits: 2 })} GB von 8 GB belegt (kostenlos bis 10 GB). Ab 8 GB nimmt die App keine Uploads mehr an. Alte Dateien werden automatisch aufgeräumt.</p>
      <div class="progress"><div style="width:${Math.min(100, (st.used / st.limit) * 100)}%"></div></div>
      <h3>Startwert</h3>
      <label class="field" style="margin-top:6px"><span>Buchungen pro Monat vor der App</span><input type="number" step="0.5" id="baseline_bookings" value="${esc(s.baseline_bookings || '3.5')}"></label>
      <button class="btn sm" data-save="baseline_bookings">Speichern</button>
      <h3>Passwort</h3>
      <label class="field" style="margin-top:6px"><span>Aktuelles Passwort</span><input type="password" id="pw_cur" autocomplete="current-password"></label>
      <label class="field"><span>Neues Passwort (min. 10 Zeichen)</span><input type="password" id="pw_new" autocomplete="new-password"></label>
      <button class="btn sm" id="pw">Passwort ändern</button>`)}

    <button class="btn block" id="out" style="margin-top:18px">Abmelden</button>
    <p class="muted small" style="margin-top:14px;text-align:center">Tipp fürs iPhone: In Safari auf „Teilen“ → „Zum Home-Bildschirm“ – dann öffnet sich die App wie eine echte App.</p>`;

  view.querySelectorAll('[data-save]').forEach(b => (b.onclick = async () => {
    const body = Object.fromEntries(b.dataset.save.split(',').map(k => [k, $('#' + k).value]));
    try { await post('/api/settings', body); toast('Gespeichert'); } catch (e) { toast(e.message); }
  }));
  $('#auto_reply').onchange = async e => { await post('/api/settings', { auto_reply: e.target.checked ? 'auto' : 'aus' }); toast(e.target.checked ? 'Automatische Antworten an' : 'Automatische Antworten aus'); };
  $('#auto_repost').onchange = async e => { await post('/api/settings', { auto_repost: e.target.checked ? '1' : '0' }); toast(e.target.checked ? 'Automatisches Teilen an' : 'Automatisches Teilen aus'); };
  view.querySelectorAll('[data-track]').forEach(cb => (cb.onchange = async () => {
    const ids = [...view.querySelectorAll('[data-track]')].filter(x => x.checked).map(x => x.dataset.track);
    await post('/api/settings', { music_approved: ids.join(',') });
    toast(cb.checked ? 'Titel freigegeben' : 'Freigabe entfernt');
  }));
  if ($('#ig_token_save')) $('#ig_token_save').onclick = async () => {
    try { const r = await post('/api/instagram/token', { token: $('#ig_token_manual').value }); toast('Verbunden mit @' + r.username); route(); } catch (e) { toast(e.message, 8000); }
  };
  $('[data-copy-code]').onclick = () => navigator.clipboard.writeText(s.appsScript).then(() => toast('Code kopiert'));
  $('#pw').onclick = async () => { try { await post('/api/password', { current: $('#pw_cur').value, next: $('#pw_new').value }); toast('Passwort geändert'); } catch (e) { toast(e.message); } };
  $('#out').onclick = async () => { await api('/api/logout'); showLogin(); };
  if (open) setTimeout(() => view.querySelector(`[data-g="${open}"]`)?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 50);
}

// ---------------- Router ----------------
const ROUTES = { heute: viewHeute, start: viewHeute, neu: viewNeu, hochladen: viewUpload, aktion: viewAktion, plan: viewPlan, kundinnen: viewKundinnen, bewertung: viewBewertung, analyse: viewAnalyse, einstellungen: viewSettings, skripte: viewSkripte };
const TAB_OF = { heute: 'heute', start: 'heute', neu: 'neu', hochladen: 'neu', aktion: 'neu', plan: 'plan', kundinnen: 'kundinnen', bewertung: 'kundinnen', analyse: 'analyse' };
const SUBPAGE = { hochladen: '#neu', aktion: '#neu', skripte: '#neu', bewertung: '#kundinnen', einstellungen: '#heute' };
let lastMain = null;
async function route() {
  const name = (location.hash.slice(1).split('?')[0]) || 'heute';
  const tab = TAB_OF[name];
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('active', a.dataset.tab === tab));
  $('#gear')?.classList.toggle('active', name === 'einstellungen');
  window.scrollTo(0, 0);
  try {
    await (ROUTES[name] || viewHeute)();
    if (SUBPAGE[name]) view.insertAdjacentHTML('afterbegin', `<a class="back" href="${lastMain || SUBPAGE[name]}">${ico('back')}Zurück</a>`);
  } catch (e) { if (e.message !== 'Bitte anmelden') view.innerHTML = `<div class="card">Fehler: ${esc(e.message)}</div>`; }
  if (!SUBPAGE[name]) lastMain = location.hash || '#heute';
}

async function start() {
  try {
    const me = await api('/api/me');
    TREATMENTS = me.treatments;
    HOOKS = me.hooks || {};
    $('#tabs').hidden = false; $('#gear').hidden = false;
    route();
  } catch { /* Login wird angezeigt */ }
}
window.addEventListener('hashchange', route);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
start();
