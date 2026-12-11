// Redaktionsplan: macht aus Uploads automatisch Beiträge und füllt freie Sendeplätze.
import { TREATMENTS, PROCESS, WHY, EVERGREEN_CAROUSELS, FEED_SLOTS, STORY_TIMES, OWN_TEMPLATES, STUDIO_TEMPLATES, FUNNEL, ANGLES, TREATMENT_MIX, STORY_PLAN, REVIEWS, fallbackCaption } from './brand.js';
import { RESULT_LINES, SUBS, POST_HOOKS, PROCESS_HEADS, FACTS_HEADS, HEALED_CAPTIONS, WISSEN_STORIES, TRUST_STORIES, REVIEW_HEADS, BOOKING_STORIES, OWN_STORY_LINES, OWN_HOOKS } from './texte.js';
import { loadFrisch, logText, leadTexts, textsOf, normText } from './frisch.js';
import { REPOST_FEED, REPOST_REEL } from './texte.js';
import { uid, berlinDay, berlinToUtc, getSetting, setSetting } from './util.js';
import { writeCaption as aiCaption, generateCarousel, generateBookingStory } from './gemini.js';
import { berlinNow } from './util.js';

const FEED_KINDS = "('carousel','reel','image')";
// 21-Tage-Regel für Sprüche: wird zu Beginn jedes Planungslaufs frisch geladen
let FR = null;
const frisch = async env => (FR = await loadFrisch(env));
const uniq = list => [...new Map(list.map(x => [normText(x), x])).values()];
const hookPool = tr => uniq([...(POST_HOOKS[tr] || []), ...(TREATMENTS[tr]?.hooks || [])]);
const pick = (arr, n) => arr[Math.abs(n) % arr.length];

async function takenTimes(env, kinds) {
  const { results } = await env.DB.prepare(
    `SELECT scheduled_at FROM posts WHERE kind IN ${kinds} AND status IN ('render','geplant','veroeffentlicht') AND scheduled_at >= ?`
  ).bind(new Date(Date.now() - 864e5).toISOString()).all();
  return results.map(r => r.scheduled_at.slice(0, 10)); // belegte Tage (UTC-Datum reicht pro Slot)
}

/** Nächster freier Feed-Platz (Mo, Di, Mi, Fr, So), frühestens in 2 Stunden */
export async function nextFeedSlot(env, extraTaken = []) {
  const taken = new Set([...(await takenTimes(env, FEED_KINDS)), ...extraTaken]);
  const earliest = Date.now() + 2 * 36e5;
  for (let i = 0; i < 60; i++) {
    const day = berlinDay(i);
    const slot = FEED_SLOTS.find(s => s.dow === day.dow);
    if (!slot) continue;
    const at = berlinToUtc(day.y, day.m, day.d, slot.time);
    if (at.getTime() < earliest) continue;
    const iso = at.toISOString();
    if (!taken.has(iso.slice(0, 10))) return iso;
  }
  return null;
}

/** Nächster freier Story-Platz (täglich 09:30 / 19:30) */
// Automatische Stories, die für eigenes Material (Upload, Repost) Platz machen dürfen
const AUTO_STORY = ['evergreen', 'wissen', 'ergebnis', 'vertrauen'];

/** Nächster freier Story-Platz. displace: automatische Story an dem Platz wird ersetzt (eigenes Material hat Vorrang) */
export async function nextStorySlot(env, earliestMs = null, { displace = false } = {}) {
  const { results } = await env.DB.prepare(
    "SELECT id, scheduled_at, topic, status, aktion_id, assets_json FROM posts WHERE kind = 'story' AND status IN ('render','geplant','bereit','pausiert','veroeffentlicht') AND scheduled_at >= ?"
  ).bind(new Date(Date.now() - 864e5).toISOString()).all();
  const taken = new Map();
  for (const r of results) { const k = r.scheduled_at.slice(0, 16); taken.set(k, [...(taken.get(k) || []), r]); }
  const earliest = earliestMs || Date.now() + 20 * 6e4;
  for (let i = 0; i < 30; i++) {
    const day = berlinDay(i);
    for (const t of STORY_TIMES) {
      const at = berlinToUtc(day.y, day.m, day.d, t);
      if (at.getTime() < earliest) continue;
      const iso = at.toISOString();
      const here = taken.get(iso.slice(0, 16));
      if (!here) return iso;
      if (displace && here.every(r => r.status !== 'veroeffentlicht' && !r.aktion_id && AUTO_STORY.includes(r.topic))) {
        for (const r of here) {
          const keys = JSON.parse(r.assets_json || '[]');
          if (keys.length) await env.MEDIA.delete(keys).catch(() => {});
          await env.DB.prepare('DELETE FROM posts WHERE id = ?').bind(r.id).run();
        }
        return iso;
      }
    }
  }
  return null;
}

function treatmentSlides(slide, t) {
  if (slide.type === 'facts' && slide.from === 'treatment') return { type: 'facts', headline: 'Gut zu wissen', items: t.facts, note: t.factNote };
  if (slide.type === 'cta' && slide.from === 'treatment')
    return { type: 'cta', headline: 'Dein Termin in _Seevetal_', body: 'Freie Termine siehst du direkt online.\nFragen vorab? Schreib mir gern per WhatsApp.', pill: 'Link in der Bio' };
  if (slide.type === 'list' && slide.items === 'WHY') return { ...slide, items: WHY };
  return slide;
}

// Beim Planen aus Uploads: sofort Vorlagen-Caption, KI-Caption später im Hintergrund (Upload bleibt schnell)
let deferCaptions = false;
async function writeCaption(env, args) {
  if (deferCaptions) return { deferred: args, ai: false, text: fallbackCaption({ topic: args.topic === 'reel' ? 'ergebnis' : args.topic, treatment: args.treatment, hook: args.hook }) };
  return aiCaption(env, args);
}

export async function insertPost(env, p) {
  // Beiträge enthalten nur Infos & Bilder – Buchung nur sanft in der Caption, nie als eigene Folie
  if (p.kind === 'carousel' && p.job?.slides) p.job.slides = p.job.slides.filter(sl => sl.type !== 'cta');
  if (FR && p.job?.slides) {
    // wiederkehrende Folien-Überschriften abwechseln (z. B. „Gut zu wissen“, „So läuft dein Termin ab“)
    const n = Math.floor(Math.random() * 100);
    p.job.slides = p.job.slides.map((sl, i) => {
      if (!i) return sl;
      if (sl.type === 'facts' && /^gut zu wissen$/i.test(normText(sl.headline))) return { ...sl, headline: FR.soft(FACTS_HEADS, p.scheduled_at, n) };
      if (sl.type === 'list' && sl.items === PROCESS) return { ...sl, headline: FR.soft(PROCESS_HEADS, p.scheduled_at, n) };
      if (sl.type === 'beforeafter' && HEALED_CAPTIONS[p.treatment] && (TREATMENTS[p.treatment]?.healed === sl.caption)) return { ...sl, caption: FR.soft(HEALED_CAPTIONS[p.treatment], p.scheduled_at, n) };
      return sl;
    });
    FR.add(textsOf(p.job), p.scheduled_at, p.id);
  }
  p.manual = p.manual ? 1 : 0;
  let captionJob = null, captionAI = false;
  if (p.caption && typeof p.caption === 'object') {
    if (p.caption.deferred) captionJob = JSON.stringify(p.caption.deferred);
    captionAI = !!p.caption.ai;
    p.caption = p.caption.text;
  }
  // KI-Kennzeichnung: Text von Gemini (Caption oder Folien) / Foto mit KI-gestützter Retusche
  const aiText = p.aiText || captionAI ? 1 : 0;
  let aiImage = 0;
  const refs = (p.job?.slides || []).flatMap(s => [s.image, s.before, s.after]).filter(Boolean).map(r => r.replace(/^media:/, ''));
  if (refs.length) {
    const row = await env.DB.prepare(`SELECT COUNT(*) AS n FROM media WHERE edit = 'profi' AND id IN (${refs.map(() => '?').join(',')})`).bind(...refs).first();
    aiImage = row.n > 0 ? 1 : 0;
  }
  await env.DB.prepare(`INSERT INTO posts (id, kind, status, treatment, set_id, topic, job_json, video_key, caption, scheduled_at, ai_text, ai_image, manual, aktion_id, repost_of)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(p.id, p.kind, p.status || 'render', p.treatment || null, p.set_id || null, p.topic || null,
    p.job ? JSON.stringify(p.job) : null, p.video_key || null, p.caption || null, p.scheduled_at, aiText, aiImage || (p.aiImage ? 1 : 0), p.manual, p.aktion_id || null, p.repost_of || null).run();
  if (captionJob) await env.DB.prepare('UPDATE posts SET caption_job = ? WHERE id = ?').bind(captionJob, p.id).run();
  // Jedes 2. automatisch gepostete Reel als Test-Reel: zuerst Nicht-Followern in der Region zeigen (viele alte Follower sind inaktiv/Ausland)
  if (p.kind === 'reel' && !p.manual) {
    const n = Number(await getSetting(env, 'trial_toggle', '0'));
    await setSetting(env, 'trial_toggle', String(n + 1));
    if (n % 2 === 1) await env.DB.prepare('UPDATE posts SET trial = 1 WHERE id = ?').bind(p.id).run();
  }
  return p.id;
}

/** Ein „Etwas von mir“-Beitrag: Foto von Nikita + ein Wert (rotierend) */
async function valuesPost(env, photos, at, setId = null) {
  const t = TREATMENTS['powder-brows'];
  const n = Number(await getSetting(env, 'own_rotation', '0'));
  await setSetting(env, 'own_rotation', n + 1);
  let tpl = FR.pick(OWN_TEMPLATES, at, { rot: n, texts: x => [x.hook] });
  if (!tpl) { const h = FR.pick(OWN_HOOKS, at, { rot: n }); if (!h) return null; tpl = { ...pick(OWN_TEMPLATES, n), hook: h }; }
  const body = tpl.slides.map(sl => (sl.items === 'PROCESS' ? { ...sl, items: PROCESS } : sl));
  const [p1, p2] = photos;
  const slides = [
    { type: 'photo', image: 'media:' + p1.id, headline: tpl.hook, sub: 'Nikita · NMY Cosmetics, Seevetal', pill: 'Swipe' },
    ...body.slice(0, 1),
    ...(p2 ? [{ type: 'photo', image: 'media:' + p2.id, headline: body[1]?.headline || FR.soft(['Natürlich statt _gemalt._', 'Mit Liebe _zum Detail._', 'Zeit _für dich._', 'Präzision braucht _Ruhe._'], at, n), sub: '' }] : []),
    ...body.slice(p2 ? 2 : 1),
    treatmentSlides({ type: 'cta', from: 'treatment' }, t),
  ];
  for (const p of photos) await env.DB.prepare('UPDATE media SET used_count = used_count + 1 WHERE id = ?').bind(p.id).run();
  return insertPost(env, { id: uid('p_'), kind: 'carousel', treatment: 'powder-brows', set_id: setId, topic: 'werte',
    job: { format: 'post', theme: 'edition', label: tpl.label, slides },
    caption: await writeCaption(env, { topic: 'werte', treatment: 'powder-brows', hook: tpl.hook, note: `Thema: ${tpl.label}. Nicht mit „Hi, ich bin Nikita“ beginnen.` }), scheduled_at: at });
}

async function ownStory(env, photo, at) {
  const n = Number(await getSetting(env, 'own_story_rotation', '0'));
  await setSetting(env, 'own_story_rotation', n + 1);
  const line = FR.pick(OWN_STORY_LINES, at, { rot: n, texts: x => x });
  if (!line) return null; // alle Sprüche in den letzten 3 Wochen schon genutzt → lieber keine Story
  const [headline, sub] = line;
  await env.DB.prepare('UPDATE media SET used_count = used_count + 1 WHERE id = ?').bind(photo.id).run();
  return insertPost(env, { id: uid('p_'), kind: 'story', topic: 'persoenlich', set_id: photo.set_id || null,
    job: { format: 'story', theme: 'edition', label: photo.role === 'ich' ? 'Nikita · NMY Cosmetics' : 'Homestudio · Seevetal', slides: [{ type: 'photostory', image: 'media:' + photo.id, headline, sub, pill: 'Link in der Bio' }] },
    scheduled_at: at });
}

/** Fotos von Nikita / dem Homestudio: Vertrauens-Beiträge */
async function planOwnPhotos(env, setId, media) {
  const t = TREATMENTS['powder-brows'];
  const me = media.filter(m => m.role === 'ich'), studio = media.filter(m => m.role === 'studio');
  const created = [], reserved = [];
  const cta = treatmentSlides({ type: 'cta', from: 'treatment' }, t);
  const rot = async key => { const n = Number(await getSetting(env, key, '0')); await setSetting(env, key, n + 1); return n; };
  if (me.length) {
    const at = await nextFeedSlot(env); reserved.push(at.slice(0, 10));
    const id = await valuesPost(env, me.slice(0, 2), at, setId); if (id) created.push(id);
  }
  if (studio.length) {
    const sr = await rot('studio_rotation');
    const at = await nextFeedSlot(env, reserved);
    const st = FR.pick(STUDIO_TEMPLATES, at, { rot: sr, texts: x => [x.hook, x.sub] }) || { ...pick(STUDIO_TEMPLATES, sr), hook: FR.soft(OWN_HOOKS, at, sr), sub: '' };
    const slides = [
      { type: 'photo', image: 'media:' + studio[0].id, headline: st.hook, sub: st.sub, pill: 'Swipe' },
      ...studio.slice(1, 3).map((m, i) => ({ type: 'photo', image: 'media:' + m.id, headline: FR.ok(st.extra[i], at) ? st.extra[i] : '' })),
      { type: 'list', headline: 'Hygiene hat Priorität', items: [
        { title: 'Nur für dich geöffnet', text: 'Einweg-Nadelmodule und Einweg-Pigmentcups – bei jeder Behandlung neu.' },
        { title: 'Saubere Arbeitsfläche', text: 'Desinfektion von Liege, Arbeitsbereich und Tools.' },
        { title: 'Handschuhe & Mundschutz', text: 'Sauberkeit und Sicherheit vom ersten Moment an.' },
      ] },
      cta,
    ];
    created.push(await insertPost(env, { id: uid('p_'), kind: 'carousel', treatment: 'powder-brows', set_id: setId, topic: 'studio',
      job: { format: 'post', theme: 'edition', label: 'Homestudio Seevetal', slides }, caption: await writeCaption(env, { topic: 'studio', treatment: 'powder-brows', hook: st.hook }), scheduled_at: at }));
  }
  // Stories: bis zu 3 Fotos als „Hinter den Kulissen“
  // eine persönliche Story pro Upload
  const storyPhoto = me[0] || studio[0];
  if (storyPhoto) { const id = await ownStory(env, storyPhoto, await nextStorySlot(env, null, { displace: true })); if (id) created.push(id); }
  await env.DB.prepare('UPDATE media SET used_count = used_count + 1 WHERE set_id = ?').bind(setId).run();
  return created;
}

/** Nach einem Upload: Beiträge aus dem Kundinnen-Set erzeugen */
export async function planFromSet(env, setId, opts = {}) {
  deferCaptions = true;
  await frisch(env);
  try { return await planFromSetInner(env, setId, opts); } finally { deferCaptions = false; }
}

/** Im Hintergrund / per Cron: Vorlagen-Captions durch KI-Captions ersetzen */
export async function improveCaptions(env, limit = 3) {
  const { results } = await env.DB.prepare("SELECT id, caption_job FROM posts WHERE caption_job IS NOT NULL AND status IN ('render','geplant','bereit') ORDER BY scheduled_at LIMIT ?").bind(limit).all();
  let n = 0;
  for (const r of results) {
    const c = await aiCaption(env, JSON.parse(r.caption_job));
    if (!c.ai) break; // KI gerade nicht verfügbar -> später erneut
    await env.DB.prepare('UPDATE posts SET caption = ?, caption_job = NULL, ai_text = 1 WHERE id = ?').bind(c.text, r.id).run();
    n++;
  }
  return n;
}

async function planFromSetInner(env, setId, { manual = false, coverText = '', ba = false } = {}) {
  const set = await env.DB.prepare('SELECT * FROM sets WHERE id = ?').bind(setId).first();
  if (!set) throw new Error('Set nicht gefunden');
  const { results: media } = await env.DB.prepare('SELECT * FROM media WHERE set_id = ? ORDER BY created_at').bind(setId).all();
  if (set.treatment === 'ich-studio') return planOwnPhotos(env, setId, media);
  const t = TREATMENTS[set.treatment] || TREATMENTS['powder-brows'];
  const by = role => media.filter(m => m.role === role);
  const before = by('vorher')[0];
  const fresh = by('danach')[0] || by('ergebnis')[0];
  const healed = by('abgeheilt')[0];
  const after = healed || fresh;
  const hero = healed || fresh || by('studio')[0];
  const video = by('video')[0];
  const n = Number(await getSetting(env, 'rotation', '0'));
  await setSetting(env, 'rotation', n + 1);
  const tr = TREATMENTS[set.treatment] ? set.treatment : 'powder-brows';
  const created = [];
  const reserved = [];
  const feedAt = hero || video ? await nextFeedSlot(env) : null;
  // Spruch fürs Titelbild: frisch (21 Tage) – sonst eine Ergebnis-Zeile, sonst der am längsten ungenutzte
  const hook = FR.pick(hookPool(tr), feedAt || new Date().toISOString(), { rot: n }) || FR.pick(RESULT_LINES[tr] || [], feedAt, { rot: n }) || FR.soft(hookPool(tr), feedAt, n);

  // 1) Feed-Karussell mit Ergebnis
  if (hero) {
    const sub = FR.pick(SUBS[tr] || [], feedAt, { rot: n }) || '';
    const slides = [{ type: 'photo', image: 'media:' + hero.id, headline: hook, sub, pill: 'Swipe' }];
    if (before && after) {
      slides.push({ type: 'beforeafter', before: 'media:' + before.id, after: 'media:' + after.id,
        beforeLabel: 'Vorher', afterLabel: healed ? 'Abgeheilt' : 'Direkt danach', caption: healed ? 'Das **abgeheilte Ergebnis** – weich und natürlich.' : t.healed });
    }
    slides.push({ type: 'list', headline: 'So läuft dein Termin ab', items: PROCESS });
    if (t.facts.length) slides.push({ type: 'facts', headline: 'Gut zu wissen', items: t.facts, note: t.factNote });
    slides.push(treatmentSlides({ type: 'cta', from: 'treatment' }, t));
    const at = feedAt;
    reserved.push(at.slice(0, 10));
    const caption = await writeCaption(env, { topic: 'ergebnis', treatment: set.treatment, hook, note: set.note, hasBeforeAfter: !!(before && after), healed: !!healed });
    created.push(await insertPost(env, { id: uid('p_'), kind: 'carousel', treatment: set.treatment, set_id: setId, topic: 'ergebnis',
      job: { format: 'post', theme: 'edition', label: t.label, slides }, caption, scheduled_at: at }));

    // 2) Story mit Ergebnis (am selben oder nächsten Tag) – mit eigenem, anderem Spruch
    const sAt = await nextStorySlot(env, null, { displace: true });
    const sHead = FR.pick(RESULT_LINES[tr] || [], sAt, { rot: n + 1 });
    if (sHead) created.push(await insertPost(env, { id: uid('p_'), kind: 'story', treatment: set.treatment, set_id: setId, topic: 'ergebnis',
      job: { format: 'story', theme: 'edition', label: `${t.label} · Seevetal`, slides: [{ type: 'photostory', image: 'media:' + hero.id, headline: sHead, sub: FR.pick(SUBS[tr] || [], sAt, { rot: n + 3 }) || '', pill: 'Link in der Bio' }] },
      scheduled_at: sAt }));
  }

  // 3) Reel aus dem Video (Original-Ton, Caption mit Hook)
  if (video) {
    const at = hero ? await nextFeedSlot(env, reserved) : feedAt;
    const caption = await writeCaption(env, { topic: 'reel', treatment: set.treatment, hook, note: set.note });
    // Startbild (Titelbild) im Edition-Look, falls ein Standbild mitgeschickt wurde
    const cover = by('cover')[0];
    const coverJob = cover ? { format: 'story', theme: 'edition', label: t.label,
      slides: [{ type: 'reelcover', image: 'media:' + cover.id, headline: coverText || (hero ? FR.pick(hookPool(tr), at, { rot: n + 5 }) || '' : hook), sub: ba ? 'Vorher → Nachher' : '' }] } : null;
    const reelId = await insertPost(env, { id: uid('p_'), kind: 'reel', status: cover ? 'render' : 'geplant', treatment: set.treatment, set_id: setId, topic: 'reel',
      video_key: video.r2_key, caption, scheduled_at: at, manual, job: coverJob });
    created.push(reelId);
    if (coverText) await logText(env, coverText, at, reelId); // Text im Video zählt auch für die 21-Tage-Regel
    // Videos bis 60 Sek. laufen zusätzlich als Story-Video
    if (video.duration == null || video.duration <= 60) {
      created.push(await insertPost(env, { id: uid('p_'), kind: 'story', status: 'geplant', treatment: set.treatment, set_id: setId, topic: 'video',
        video_key: video.r2_key, scheduled_at: await nextStorySlot(env, null, { displace: true }), manual }));
    }
  }
  await env.DB.prepare('UPDATE media SET used_count = used_count + 1 WHERE set_id = ?').bind(setId).run();
  return created;
}

/** Was hat bisher funktioniert? Punkte je Blickwinkel aus Instagram-Zahlen und Buchungen (72 h). */
async function angleScores(env) {
  const { results } = await env.DB.prepare(`SELECT p.job_json, p.published_at, m.reach, m.saved, m.shares FROM posts p
    LEFT JOIN ig_media m ON m.id = p.ig_media_id WHERE p.status = 'veroeffentlicht' AND p.kind = 'carousel' AND p.published_at >= ?`)
    .bind(new Date(Date.now() - 120 * 864e5).toISOString()).all();
  const { results: bk } = await env.DB.prepare("SELECT booked_at FROM bookings WHERE status = 'gebucht' AND booked_at >= ?").bind(new Date(Date.now() - 120 * 864e5).toISOString()).all();
  const scores = {};
  for (const r of results) {
    const angle = JSON.parse(r.job_json || '{}').angle; if (!angle || r.reach == null) continue;
    const t0 = new Date(r.published_at).getTime();
    const b = bk.filter(x => { const t = new Date(x.booked_at).getTime(); return t >= t0 && t - t0 <= 72 * 36e5; }).length;
    const score = (r.saved || 0) * 3 + (r.shares || 0) * 4 + (r.reach || 0) / 100 + b * 25;
    (scores[angle] ||= []).push(score);
  }
  return Object.fromEntries(Object.entries(scores).map(([k, v]) => [k, v.reduce((a, c) => a + c, 0) / v.length]));
}

/** Blickwinkel wählen: Bewährtes öfter, Neues weiter ausprobieren */
function chooseAngle(stage, scores, recentAngles) {
  const list = ANGLES[stage].filter(a => !recentAngles.slice(0, 3).includes(a));
  const max = Math.max(1, ...list.map(a => scores[a] || 0));
  const weights = list.map(a => (a in scores ? 0.6 + 2 * (scores[a] / max) : 1.4));
  let r = Math.random() * weights.reduce((a, c) => a + c, 0);
  for (const [i, w] of weights.entries()) { if ((r -= w) <= 0) return list[i]; }
  return list[0];
}

const FALLBACK_TOPIC = { reichweite: ['wissen'], vertrauen: ['vertrauen', 'heilung'], buchung: ['angebot'] };

/** Täglich: nächste 7 Tage auffüllen – Mo Reichweite, Mi Vertrauen, Fr Buchung; Stories: morgens Mehrwert, abends Buchung */
export async function autofill(env) {
  let made = 0;
  await frisch(env);
  const inWindow = () => [...new Set(FR.e.filter(x => Math.abs(x.t - Date.now()) < 30 * 864e5).map(x => x.n))];
  const scores = await angleScores(env);
  const { results: recent } = await env.DB.prepare("SELECT job_json FROM posts WHERE kind = 'carousel' ORDER BY created_at DESC LIMIT 12").all();
  const recentJobs = recent.map(r => JSON.parse(r.job_json || '{}'));
  const recentAngles = recentJobs.map(j => j.angle).filter(Boolean);
  const recentHooks = recentJobs.map(j => j.slides?.[0]?.headline).filter(Boolean).map(h => h.replace(/_/g, ''));
  const learnings = Object.entries(scores).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([a]) => a);

  for (let i = 0; i < FEED_SLOTS.length; i++) {
    const at = await nextFeedSlot(env);
    if (!at || new Date(at) - Date.now() > 7 * 864e5) break;
    const dow = berlinNow(new Date(at)).dow;
    const stage = FUNNEL[dow] || 'reichweite';
    const n = Number(await getSetting(env, 'evergreen_feed', '0'));
    await setSetting(env, 'evergreen_feed', n + 1);
    const mixT = ((await getSetting(env, 'treatment_mix')) || '').split(',').filter(k => TREATMENTS[k]); // von der Claude-Analyse gesteuert
    const treatment = stage === 'buchung' || stage === 'reichweite' ? pick(mixT.length ? mixT : TREATMENT_MIX, n) : 'powder-brows';
    const t = TREATMENTS[treatment];
    const angle = chooseAngle(stage, scores, recentAngles);
    if (i) await new Promise(r => setTimeout(r, 7000)); // Gratis-Kontingent schonen
    const ai0 = await generateCarousel(env, { treatment, stage, angle, learnings, recentHooks: [...recentHooks, ...inWindow()].slice(0, 45) });
    const ai = ai0 && FR.ok(ai0.hook, at) ? ai0 : null; // KI-Hook schon in den letzten/nächsten 3 Wochen? → Vorlage
    if (ai && !FR.ok(ai.sub, at)) ai.sub = '';
    let slides, label, hook, aiText = false;
    if (ai) {
      aiText = true;
      hook = ai.hook;
      label = t.label;
      slides = [{ type: 'cover', headline: ai.hook, sub: ai.sub || '' }, ...ai.slides];
      if (stage !== 'reichweite' && t.facts.length) slides.push({ type: 'facts', headline: 'Gut zu wissen', items: t.facts, note: t.factNote });
      slides.push(treatmentSlides({ type: 'cta', from: 'treatment' }, t));
    } else {
      // Ersatz-Vorlage: passend zum Wochenziel, aber keine, die kürzlich lief
      const fresh = EVERGREEN_CAROUSELS.filter(c => FR.allOk(leadTexts(c), at));
      const pool = fresh.filter(c => FALLBACK_TOPIC[stage].includes(c.topic));
      if (!fresh.length) continue; // alle Vorlagen in den letzten 3 Wochen genutzt → morgen neuer KI-Versuch
      const tpl = pick(pool.length ? pool : fresh, n);
      slides = tpl.slides.map(s => treatmentSlides(s, TREATMENTS[tpl.treatment]));
      label = tpl.label; hook = slides[0].headline;
    }
    // Abwechslung im Feed: Bild- und Info-Beiträge gemischt (z. B. 2 Bild · 1 Info · 2 Bild · 1 Info · 1 Bild · 2 Info)
    const FEED_MIX = ((await getSetting(env, 'feed_mix_pattern')) || '1,1,0,1,1,0,1,0,0').split(',').map(Number); // 1 = Bild, 0 = Info
    const mixN = Number(await getSetting(env, 'feed_mix', '0')); await setSetting(env, 'feed_mix', mixN + 1);
    if (FEED_MIX[mixN % FEED_MIX.length] && slides[0]?.type === 'cover') {
      const ph = stage === 'vertrauen' ? await portraitPhoto(env, at) : await resultPhoto(env, at, treatment);
      if (ph) slides[0] = { type: 'photo', image: 'media:' + ph.id, headline: slides[0].headline, sub: slides[0].sub || FR.pick(SUBS[treatment] || [], at, { rot: n }) || '', pill: 'Swipe' };
    }
    recentHooks.unshift(String(hook).replace(/_/g, '')); recentAngles.unshift(angle);
    const caption = await writeCaption(env, { topic: stage, angle, treatment, hook });
    await insertPost(env, { id: uid('p_'), kind: 'carousel', treatment, topic: stage, aiText,
      job: { format: 'post', theme: 'edition', label, angle, slides }, caption, scheduled_at: at });
    made++;
  }

  // Stories der nächsten 7 Tage – 4 pro Tag, abwechselnd Text und Foto:
  // 09:30 Wissen (Text) · 12:30 echtes Ergebnis (Foto) · 16:30 Kundenstimme (Text) bzw. Studio/Nikita (Foto) · 19:30 Buchungsaufruf (Foto)
  const { results: rs } = await env.DB.prepare("SELECT job_json FROM posts WHERE kind = 'story' ORDER BY created_at DESC LIMIT 12").all();
  const recentStory = rs.map(r => JSON.parse(r.job_json || '{}').slides?.[0]?.headline).filter(Boolean);
  const rot = async key => { const n = Number(await getSetting(env, key, '0')); await setSetting(env, key, n + 1); return n; };
  const wissen = WISSEN_STORIES, vertrauen = TRUST_STORIES;
  const sv = x => [x.headline, x.body];
  let gemini = 0, earliest = null;
  for (let i = 0; i < 40; i++) {
    const at = await nextStorySlot(env, earliest);
    if (!at || new Date(at) - Date.now() > 7 * 864e5) break;
    const t = berlinNow(new Date(at));
    let role = STORY_PLAN[`${String(t.hh).padStart(2, '0')}:${String(t.mm).padStart(2, '0')}`] || 'wissen';
    let job = null, aiText = false;
    if (role === 'ergebnis') {
      job = await resultStoryJob(env, at, await rot('story_ergebnis'));
      if (!job) { // keine Ergebnis-Fotos frei → Foto von Nikita/Studio mit Vertrauens-Text, sonst Text
        const v = FR.pick(vertrauen, at, { rot: await rot('story_vertrauen'), texts: sv });
        const ph = v && await portraitPhoto(env, at);
        job = v ? (ph ? photoStory(v, ph.id) : textStory(v)) : null;
      }
    }
    // sanft statt aggressiv: Buchungsaufruf nur jeden zweiten Abend, sonst echtes Ergebnis
    if (role === 'buchung' && Math.floor(new Date(at) / 864e5) % 2) { job = await resultStoryJob(env, at, await rot('story_ergebnis')); if (job) role = 'ergebnis'; }
    if (role === 'buchung') {
      const n = await rot('booking_story');
      let s = null;
      let bt = pick(TREATMENT_MIX, n);
      if (gemini < 7) { if (gemini++) await new Promise(r => setTimeout(r, 7000)); s = await generateBookingStory(env, { treatment: bt, recent: [...recentStory, ...inWindow()].slice(0, 45) }); }
      if (s && FR.allOk(sv(s), at)) { aiText = true; FR.add(sv(s), at); }
      else { s = FR.pick(BOOKING_STORIES, at, { rot: n, texts: sv }); bt = s ? BOOKING_TREATMENT[s.label] || null : null; }
      job = s ? (await resultStoryJob(env, at, n, s.headline, bt)) || textStory(s, 'Link in der Bio') : null; // Foto passt immer zur Behandlung im Text
    }
    if (role === 'vertrauen') {
      const n = await rot('story_vertrauen');
      const rv = n % 2 === 0 ? await reviewStory(env, n / 2, at) : null;
      if (rv) job = textStory(rv);
      else {
        const v = FR.pick(vertrauen, at, { rot: Math.floor(n / 2), texts: sv });
        const ph = v && await portraitPhoto(env, at);
        job = v ? (ph ? photoStory(v, ph.id) : textStory(v)) : null;
      }
    }
    if (role === 'wissen') { const w = FR.pick(wissen, at, { rot: await rot('evergreen_story'), texts: sv }); job = w ? textStory(w) : null; }
    if (!job) { earliest = new Date(at).getTime() + 6e4; continue; } // kein frischer Spruch → Platz bleibt frei (keine Wiederholung)
    recentStory.unshift(job.slides[0].headline);
    await insertPost(env, { id: uid('p_'), kind: 'story', topic: role, aiText, job, scheduled_at: at });
    made++;
  }
  return made;
}

const textStory = (s, pill = '') => ({ format: 'story', theme: 'edition', label: s.label, slides: [{ type: 'story', headline: s.headline, body: s.body, pill } ] });

/** Echte Kundenstimme – unverändert (Google-Bewertungen aus der App, sonst Stimmen von der Website) */
async function reviewStory(env, n, at) {
  let G = {}; try { G = JSON.parse((await getSetting(env, 'google_reviews')) || '{}'); } catch { G = {}; }
  const google = (G.reviews || []).filter(r => r.text && r.text.length <= 230).map(r => ({ text: r.text, who: `${r.name || 'Kundin'} · Google-Bewertung` }));
  const pool = google.length ? google : REVIEWS.map(text => ({ text, who: 'Kundenstimme' }));
  const body = r => `„${r.text}“\n– ${r.who}`;
  const r = FR.pick(pool, at, { rot: n, texts: x => [body(x)] });
  if (!r) return null; // jede Bewertung höchstens alle 3 Wochen
  const head = FR.pick(REVIEW_HEADS, at, { rot: n });
  if (!head) return null;
  return { label: 'Kundenstimme', headline: head, body: body(r) };
}

const LABEL_TO_TREATMENT = { 'Lip Blush': 'lip-blush', 'Powder Brows': 'powder-brows', Lashlifting: 'lashlifting', Browlifting: 'browlifting', Microneedling: 'microneedling' };
const notUsedSince = days => `NOT EXISTS (SELECT 1 FROM posts p WHERE p.scheduled_at > ? AND p.job_json LIKE '%media:' || m.id || '%')`;

/** Echtes Ergebnis-Foto (nur mit Einwilligung): Uploads + freigegebene Buchungsseiten-Ergebnisse; gleiches Foto frühestens nach 6 Tagen wieder */
export async function resultPhoto(env, at, treatment = null, days = 6) {
  const since = new Date(new Date(at) - days * 864e5).toISOString();
  let bio = []; try { bio = JSON.parse((await getSetting(env, 'bio_images')) || '{}').results || []; } catch { bio = []; }
  const bioMap = Object.fromEntries(bio.map(r => [r.id, LABEL_TO_TREATMENT[r.label]]).filter(([, t]) => t));
  const keys = Object.keys(TREATMENTS), bioIds = Object.keys(bioMap);
  const { results } = await env.DB.prepare(`SELECT m.id, m.role, s.treatment, m.used_count FROM media m JOIN sets s ON s.id = m.set_id
      WHERE m.kind = 'photo' AND s.consent = 1 AND ((m.role IN ('danach','abgeheilt','ergebnis') AND s.treatment IN (${keys.map(() => '?').join(',')}))
        ${bioIds.length ? `OR m.id IN (${bioIds.map(() => '?').join(',')})` : ''})
      AND ${notUsedSince(days)} ORDER BY m.used_count, RANDOM() LIMIT 20`).bind(...keys, ...bioIds, since).all();
  const rows = results.map(r => ({ ...r, treatment: bioMap[r.id] || r.treatment, role: bioMap[r.id] ? 'danach' : r.role }));
  const m = (treatment && rows.find(r => r.treatment === treatment)) || rows[0];
  if (!m) return null;
  await env.DB.prepare('UPDATE media SET used_count = used_count + 1 WHERE id = ?').bind(m.id).run();
  return m;
}

/** Foto von Nikita oder dem Studio (echt, keine KI-Bilder) – frühestens nach 4 Tagen wieder */
export async function portraitPhoto(env, at, days = 4) {
  const since = new Date(new Date(at) - days * 864e5).toISOString();
  const m = await env.DB.prepare(`SELECT m.id FROM media m WHERE m.kind = 'photo' AND (m.role IN ('ich','studio') OR m.id IN ('real_studio1','b_about'))
      AND ${notUsedSince(days)} ORDER BY m.used_count, RANDOM() LIMIT 1`).bind(since).first();
  if (!m) return null;
  await env.DB.prepare('UPDATE media SET used_count = used_count + 1 WHERE id = ?').bind(m.id).run();
  return m;
}

const photoStory = (s, mediaId) => ({ format: 'story', theme: 'edition', label: s.label,
  slides: [{ type: 'photostory', image: 'media:' + mediaId, headline: s.headline, sub: s.body, pill: '' }] });

/** Ergebnis-Story mit einem echten Kundinnen-Foto (Text unter dem Foto, nichts verdeckt das Ergebnis) */
const BOOKING_TREATMENT = { 'Powder Brows · Seevetal': 'powder-brows', 'Lip Blush · Seevetal': 'lip-blush', Lashlifting: 'lashlifting' };

async function resultStoryJob(env, at, n, headline = null, treatment = null) {
  const m = await resultPhoto(env, at, treatment);
  if (!m || (headline && treatment && m.treatment !== treatment)) return null; // kein passendes Foto → lieber Text
  const t = TREATMENTS[m.treatment];
  const tag = { danach: 'Direkt danach', abgeheilt: 'Abgeheilt', ergebnis: 'Ergebnis' }[m.role] || 'Ergebnis';
  const head = headline || FR.pick(RESULT_LINES[m.treatment] || [], at, { rot: n });
  if (!head) return null;
  return { format: 'story', theme: 'edition', label: 'Echte Ergebnisse',
    slides: [{ type: 'resultstory', image: 'media:' + m.id, headline: head, tag: `${tag} · ${t.label}`, pill: 'Link in der Bio' }] };
}

/** Schon geplante Beiträge prüfen: Taucht ein Spruch innerhalb von 21 Tagen doppelt auf, bekommt der spätere einen neuen.
 *  Fest bleiben: Veröffentlichtes, Reels (Text steckt im Video) und deine eigenen Aktionen. Ohne frischen Ersatz entfällt eine Story. */
export async function entdoppeln(env) {
  const since = new Date(Date.now() - 22 * 864e5).toISOString();
  const { results } = await env.DB.prepare(`SELECT id, kind, status, topic, treatment, aktion_id, scheduled_at, job_json, assets_json FROM posts
    WHERE scheduled_at >= ? AND status NOT IN ('fehler') AND job_json IS NOT NULL ORDER BY scheduled_at`).bind(since).all();
  const editable = r => ['render', 'geplant', 'bereit', 'pausiert'].includes(r.status) && !r.aktion_id && r.kind !== 'reel';
  const ids = new Set(results.filter(editable).map(r => r.id));
  await frisch(env);
  const done = new Set();
  // Prüfen: nur gegen Festes + bereits geprüfte (frühere) Beiträge → der spätere bekommt den neuen Spruch.
  // Ersatz wählen: gegen alles (auch spätere Beiträge), damit keine neue Dopplung entsteht.
  const checkOk = (texts, at, id) => { FR.only = x => !ids.has(x.id) || done.has(x.id); FR.skipId = id; const ok = FR.allOk(texts, at); FR.only = null; return ok; };
  const labelTr = Object.fromEntries(Object.entries(TREATMENTS).map(([k, t]) => [t.label, k]));
  const sv = x => [x.headline, x.body];
  let changed = 0, removed = 0;
  for (const r of results.filter(editable)) {
    const job = JSON.parse(r.job_json); const s0 = job.slides?.[0]; const at = r.scheduled_at;
    FR.skipId = null;
    if (!s0 || checkOk(leadTexts(job), at, r.id)) { done.add(r.id); continue; }
    FR.skipId = r.id; FR.e = FR.e.filter(e => e.id !== r.id); // eigene alte Texte zählen beim Ersatz nicht
    done.add(r.id);
    const rot = Math.floor(Math.random() * 50);
    const tr = r.treatment || labelTr[String(s0.tag || '').split(' · ').pop()] || labelTr[String(job.label || '').split(' · ')[0]] || null;
    let ns = null, label = job.label;
    if (r.topic === 'repost') { const h = FR.pick(s0.reel ? REPOST_REEL : REPOST_FEED, at, { rot }); if (h) ns = { ...s0, headline: h }; }
    else if (s0.type === 'resultstory') { const h = tr && FR.pick(RESULT_LINES[tr] || [], at, { rot }); if (h) ns = { ...s0, headline: h }; }
    else if (s0.type === 'photostory') {
      if (r.topic === 'persoenlich') { const l = FR.pick(OWN_STORY_LINES, at, { rot, texts: x => x }); if (l) ns = { ...s0, headline: l[0], sub: l[1] }; }
      else if (tr && r.topic === 'ergebnis') { const h = FR.pick(RESULT_LINES[tr] || [], at, { rot }); if (h) ns = { ...s0, headline: h, sub: FR.pick(SUBS[tr] || [], at, { rot }) || '' }; }
      else { const v = FR.pick(TRUST_STORIES, at, { rot, texts: sv }); if (v) { ns = { ...s0, headline: v.headline, sub: v.body }; label = v.label; } }
    } else if (s0.type === 'story') {
      const pool = r.topic === 'wissen' ? WISSEN_STORIES : r.topic === 'buchung' ? BOOKING_STORIES : TRUST_STORIES;
      if (job.label === 'Kundenstimme' && FR.ok(s0.body, at)) { const h = FR.pick(REVIEW_HEADS, at, { rot }); if (h) ns = { ...s0, headline: h }; }
      if (!ns) { const v = FR.pick(pool, at, { rot, texts: sv }); if (v) { ns = { ...s0, headline: v.headline, body: v.body }; label = v.label; } }
    } else if (s0.type === 'cover' || s0.type === 'photo') {
      const own = ['werte', 'studio'].includes(r.topic);
      const h = FR.ok(s0.headline, at) ? s0.headline : own ? FR.pick(OWN_HOOKS, at, { rot }) : FR.pick(hookPool(tr || 'powder-brows'), at, { rot }) || FR.pick(RESULT_LINES[tr || 'powder-brows'], at, { rot });
      if (h) ns = { ...s0, headline: h, sub: s0.sub && FR.ok(s0.sub, at) ? s0.sub : own ? '' : FR.pick(SUBS[tr || 'powder-brows'] || [], at, { rot }) || '' };
    }
    const keys = JSON.parse(r.assets_json || '[]');
    if (ns) {
      const nj = { ...job, label, slides: [ns, ...job.slides.slice(1)] };
      await env.DB.prepare("UPDATE posts SET job_json = ?, status = 'render', assets_json = NULL, error = NULL WHERE id = ?").bind(JSON.stringify(nj), r.id).run();
      if (keys.length) await env.MEDIA.delete(keys).catch(() => {});
      FR.add(textsOf(nj), at, r.id); changed++;
    } else if (r.kind === 'story') {
      await env.DB.prepare('DELETE FROM posts WHERE id = ?').bind(r.id).run();
      if (keys.length) await env.MEDIA.delete(keys).catch(() => {});
      removed++;
    } else FR.add(textsOf(job), at, r.id);
  }
  FR.skipId = null;
  return { changed, removed };
}

export { fallbackCaption };
