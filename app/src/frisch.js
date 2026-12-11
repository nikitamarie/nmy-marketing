// 21-Tage-Regel: Derselbe Spruch erscheint frühestens nach 3 Wochen wieder – egal ob Story, Reel oder Beitrag.
// Geprüft wird in beide Richtungen (auch gegen bereits geplante Beiträge), damit nichts „nachrutscht“.
import { getSetting, setSetting } from './util.js';

export const SPERRE_TAGE = 21;
const WINDOW = SPERRE_TAGE * 864e5;

// Satzzeichen und Hervorhebungen zählen nicht: „Wach aussehen, ganz natürlich.“ = „Wach aussehen – ganz natürlich“
export const normText = s => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
const words = n => new Set(n.split(' ').filter(w => w.length > 1));
// fast gleiche Sprüche (≥ 75 % gleiche Wörter) gelten ebenfalls als Wiederholung
const similar = (a, b) => {
  if (a === b) return true;
  const A = words(a), B = words(b); if (A.size < 3 || B.size < 3) return false;
  let i = 0; for (const w of A) if (B.has(w)) i++;
  return i / (A.size + B.size - i) >= 0.75;
};

// Feste Zeilen, die keine „Sprüche“ sind (Namenszeile, Hinweise unter dem Bild)
const IGNORE = new Set(['nikita · nmy cosmetics, seevetal', 'nmy cosmetics · seevetal', 'vorher → nachher', 'swipe', 'link in der bio', 'jetzt im profil ansehen'].map(normText));

/** Alle Texte eines Beitrags, die auf dem Bild stehen */
export function textsOf(job) {
  const out = [];
  for (const s of job?.slides || []) {
    for (const k of ['headline', 'sub']) if (s?.[k]) out.push(s[k]);
    if (s?.body && /^(story|text)$/.test(s.type || '')) out.push(s.body);
    if (s?.caption && s.type === 'beforeafter') out.push(s.caption);
  }
  if (job?.vtext) out.push(job.vtext);
  return out;
}
/** Nur die „Haupt-Sprüche“ (Titelbild / Story) – für diese gilt die Sperre streng */
export function leadTexts(job) {
  const s = job?.slides?.[0]; if (!s) return job?.vtext ? [job.vtext] : [];
  return [s.headline, s.sub, /^(story)$/.test(s.type || '') ? s.body : null, job?.vtext].filter(Boolean);
}

export class Frisch {
  constructor(entries = []) { this.e = entries; }
  ok(text, at) {
    const n = normText(text); if (!n || IGNORE.has(n)) return true;
    const t = +new Date(at);
    return !this.e.some(x => Math.abs(x.t - t) < WINDOW && (!this.skipId || x.id !== this.skipId) && (!this.only || this.only(x)) && similar(x.n, n));
  }
  allOk(texts, at) { return texts.filter(Boolean).every(x => this.ok(x, at)); }
  add(texts, at, id = null) { for (const x of [].concat(texts).filter(Boolean)) { const n = normText(x); if (n && !IGNORE.has(n)) this.e.push({ n, t: +new Date(at), id }); } }
  /** Erstes passendes Element ab Rotations-Position, dessen Texte alle frisch sind – sonst null */
  pick(list, at, { rot = 0, texts = x => [x] } = {}) {
    for (let i = 0; i < list.length; i++) {
      const c = list[(Math.abs(rot) + i) % list.length];
      const tx = texts(c);
      if (this.allOk(tx, at)) { this.add(tx, at); return c; }
    }
    return null;
  }
  /** Für Zwischenüberschriften: frisch bevorzugt, sonst die am längsten nicht genutzte */
  soft(list, at, rot = 0) {
    const c = this.pick(list, at, { rot });
    if (c) return c;
    const t = +new Date(at);
    const age = x => Math.min(...this.e.filter(e => similar(e.n, normText(x))).map(e => Math.abs(e.t - t)), Infinity);
    const best = [...list].sort((a, b) => age(b) - age(a))[0];
    this.add(best, at); return best;
  }
}

/** Alle Texte aus Beiträgen der letzten und nächsten 3 Wochen (+ Video-Texte aus dem Text-Protokoll) */
export async function loadFrisch(env, { excludeId = null } = {}) {
  const since = new Date(Date.now() - (WINDOW + 864e5)).toISOString();
  const { results } = await env.DB.prepare("SELECT id, scheduled_at, job_json FROM posts WHERE scheduled_at >= ? AND status NOT IN ('fehler')").bind(since).all();
  const f = new Frisch();
  for (const r of results) {
    if (r.id === excludeId) continue;
    let job = null; try { job = JSON.parse(r.job_json || 'null'); } catch { job = null; }
    f.add(textsOf(job), r.scheduled_at, r.id);
  }
  for (const x of await textLog(env)) f.e.push({ n: x.n, t: x.t, id: x.id || null });
  return f;
}

/** Texte, die nicht im Bild-Job stehen (z. B. Text im Video) */
async function textLog(env) {
  try { return JSON.parse(await getSetting(env, 'text_log', '[]')); } catch { return []; }
}
export async function logText(env, text, at, id = null) {
  const n = normText(text); if (!n) return;
  const cut = Date.now() - 2 * WINDOW;
  const list = (await textLog(env)).filter(x => x.t > cut);
  list.push({ n, t: +new Date(at || Date.now()), id });
  await setSetting(env, 'text_log', JSON.stringify(list.slice(-300)));
}
