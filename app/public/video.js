// Entfernt den Ton aus Videos direkt auf dem Handy (ffmpeg.wasm, kostenlos, kein Upload an fremde Dienste).
// Das Bild wird nicht neu berechnet (Stream-Kopie) – schnell und ohne Qualitätsverlust.
import { FFmpeg } from './vendor/ffmpeg/index.js';
import { toBlobURL, fetchFile } from './vendor/util/index.js';

const CORE = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm';
let ffPromise = null;

function load() {
  if (!ffPromise) {
    ffPromise = (async () => {
      const ff = new FFmpeg();
      // Videowerkzeug (ca. 30 MB) – bei sehr langsamem Netz nach 90 Sek. abbrechen statt endlos zu laden
      await withTimeout((async () => {
        await ff.load({
          coreURL: await toBlobURL(`${CORE}/ffmpeg-core.js`, 'text/javascript'),
          wasmURL: await toBlobURL(`${CORE}/ffmpeg-core.wasm`, 'application/wasm'),
        });
        return true;
      })(), 90000, false).then(ok => { if (!ok) throw new Error('Videowerkzeug lädt nicht (Internet langsam?) – bitte im WLAN erneut versuchen'); });
      return ff;
    })().catch(e => { ffPromise = null; throw e; });
  }
  return ffPromise;
}

// Zeitlimit: hängt ein Schritt auf dem Handy, geht es mit dem Ersatzwert weiter (nie endlos „lädt …“)
const withTimeout = (p, ms, fallback) => Promise.race([p, new Promise(r => setTimeout(() => r(fallback), ms))]);

// Eigene NMY-Musik (scripts/musik2.py, per Code komponiert, Soundfont FluidR3 GM unter MIT-Lizenz → frei von fremden Rechten)
// Jeder Titel hat ein eigenes Genre, Tempo und eigene Instrumente, damit die Reels nicht alle gleich klingen.
export const TRACKS = [
  // Trend-Pop (scripts/musik3.py) – angelehnt an aktuelle Genres, Melodien komplett eigen
  { id: 'disco', name: 'Disco', mood: 'Nu-Disco / Funk-Pop · 118 BPM – Gute-Laune-Groove', trend: true },
  { id: 'funkeln', name: 'Funkeln', mood: 'Future Bass · 150 BPM – großer Reveal-Moment', trend: true },
  { id: 'fuego', name: 'Fuego', mood: 'Reggaeton / Latin-Pop · 96 BPM – selbstbewusst, für Lippen', trend: true },
  { id: 'glitzer', name: 'Glitzer', mood: 'UK Garage · 132 BPM – Y2K-Vibe mit Vocal-Chops', trend: true },
  { id: 'gold', name: 'Gold', mood: 'Amapiano · 113 BPM – entspannt, sehr angesagt', trend: true },
  { id: 'vibe', name: 'Vibe', mood: 'Afrobeats · 104 BPM – sommerlich, mit Gitarre & Kalimba', trend: true },
  { id: 'neon', name: 'Neon', mood: '80s-Synthpop · 112 BPM – Retro-Glam', trend: true },
  { id: 'groove', name: 'Groove', mood: 'Tech House · 125 BPM – treibend, cool', trend: true },
  // Ruhigere Titel (scripts/musik2.py)
  { id: 'glow', name: 'Glow', mood: 'Soft House · 120 BPM – strahlend, für Ergebnisse' },
  { id: 'kino', name: 'Kino', mood: 'Cinematic Streicher · 84 BPM – großer Vorher/Nachher-Moment' },
  { id: 'seide', name: 'Seide', mood: 'Lo-fi Chillhop · 82 BPM – weich & elegant' },
  { id: 'samt', name: 'Samt', mood: 'R&B Slow Jam · 70 BPM – sinnlich, für Lippen' },
  { id: 'morgenlicht', name: 'Morgenlicht', mood: 'Akustik-Pop mit Gitarre · 100 BPM – hell & frisch' },
  { id: 'sonne', name: 'Sonne', mood: 'Tropical Pop mit Marimba · 104 BPM – leicht & sommerlich' },
  { id: 'atelier', name: 'Atelier', mood: 'Pizzicato & Marimba · 112 BPM – verspielt, für Tipps' },
  { id: 'cafe', name: 'Café', mood: 'Bossa Nova · 132 BPM – entspannt, Studio-Alltag' },
  { id: 'harfe', name: 'Harfe', mood: 'Harfe & Flöte · 72 BPM – Spa, Pflege & Heilung' },
  { id: 'ruhe', name: 'Ruhe', mood: 'Klavier & Streicher · 68 BPM – ruhig & vertrauensvoll' },
];

// Mehrere passende Titel pro Thema – Trend-Pop zuerst, die App wechselt ab, damit nicht jedes Reel gleich klingt
const POOLS = {
  ba: ['funkeln', 'disco', 'kino', 'glow'], 'lip-blush': ['fuego', 'glitzer', 'samt', 'seide'],
  'powder-brows': ['disco', 'gold', 'vibe', 'morgenlicht', 'glow'], browlifting: ['groove', 'vibe', 'morgenlicht'],
  lashlifting: ['neon', 'vibe', 'sonne'], microneedling: ['gold', 'harfe'],
  wissen: ['atelier', 'gold', 'cafe'], studio: ['vibe', 'cafe', 'ruhe'], vertrauen: ['ruhe', 'harfe'],
};
let rot = 0;
try { rot = Number(localStorage.getItem('nmy_music_rot')) || 0; } catch { /* privates Fenster */ }

/** Nach jedem fertigen Video mit Musik: beim nächsten Mal kommt der nächste passende Titel dran */
export function nextMusic() { rot++; try { localStorage.setItem('nmy_music_rot', String(rot)); } catch { /* egal */ } }

/** Passende Musik zum Thema. Mit approved = nur freigegebene Titel. */
export function trackFor(treatment, { ba = false, format = '', approved = null } = {}) {
  let key = treatment in POOLS ? treatment : 'studio';
  if (ba || /vorher|nachher/i.test(format)) key = 'ba';
  else if (/ehrlich|vertrauen|mythos/i.test(format)) key = 'vertrauen';
  else if (/tipps|wissen|erklärt|ablauf|frage/i.test(format) && treatment !== 'lip-blush') key = 'wissen';
  else if (/persönlich|behind/i.test(format)) key = 'studio';
  const pool = POOLS[key].filter(id => !approved || approved.includes(id));
  if (!pool.length) return approved ? (approved.find(id => TRACKS.some(t => t.id === id)) || null) : 'ruhe';
  return pool[rot % pool.length];
}

/** Leise Musik UNTER deine Stimme legen (Stimme bleibt voll, Musik ca. 10 %, weich ein- und ausgeblendet) */
export async function addMusicBed(file, music, duration = null, onStatus = () => {}) {
  if (!music) return file;
  onStatus('Musik wird leise unterlegt …');
  const ff = await load();
  const d = Math.min(Number(duration) || 15, 90);
  await ff.writeFile('mb.in', await fetchFile(file));
  await ff.writeFile('bed.m4a', await fetchFile(`/musik/${music}.m4a?v=2`));
  const fade = Math.max(0, d - 1.5).toFixed(2);
  // amix halbiert jede Spur → danach ×2, damit die Stimme so laut bleibt wie vorher
  const code = await ff.exec(['-i', 'mb.in', '-stream_loop', '-1', '-i', 'bed.m4a', '-filter_complex',
    `[1:a]volume=0.1,afade=t=in:st=0:d=1.2,afade=t=out:st=${fade}:d=1.5[m];[0:a][m]amix=inputs=2:duration=first:dropout_transition=0,volume=2[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-t', String(d), '-movflags', '+faststart', 'mb.mp4']);
  let out = file;
  if (code === 0) { const data = await ff.readFile('mb.mp4'); out = new File([data.slice()], 'reel-mit-musik.mp4', { type: 'video/mp4' }); }
  for (const f of ['mb.in', 'bed.m4a', 'mb.mp4']) await ff.deleteFile(f).catch(() => {});
  return out; // klappt es nicht (z. B. Video ohne Ton), bleibt das Video unverändert
}

/**
 * Entfernt den Originalton. Optional wird eigene, lizenzfreie NMY-Musik unterlegt (eingeblendet, ausgeblendet).
 * @param {{music?: string|null, duration?: number}} opts
 * @returns {Promise<File>} MP4 ohne Originalton
 */
export async function muteVideo(file, onStatus = () => {}, { music = null, duration = null } = {}) {
  onStatus('Videowerkzeug wird geladen …');
  const ff = await load();
  const ext = /quicktime|\.mov$/i.test(file.type || file.name) ? 'mov' : 'mp4';
  const input = `in.${ext}`;
  onStatus('Ton wird entfernt …');
  await ff.writeFile(input, await fetchFile(file));
  // Video-Codec erkennen (HEVC braucht für Instagram/iPhone das Kennzeichen hvc1)
  let info = '';
  const onLog = ({ message }) => { info += message + '\n'; };
  ff.on('log', onLog);
  await ff.exec(['-hide_banner', '-i', input]).catch(() => {});
  const hevc = /Video:\s*hevc/i.test(info);
  info = '';
  // Verlustfreie Stream-Kopie (Video bleibt, wie es ist – nur ohne Ton)
  const code = await ff.exec(['-i', input, '-map', '0:v:0', '-c:v', 'copy', ...(hevc ? ['-tag:v', 'hvc1'] : []), '-an', '-movflags', '+faststart', 'out.mp4']);
  ff.off('log', onLog);
  if (code !== 0) throw new Error('Ton konnte nicht entfernt werden');
  let data = await ff.readFile('out.mp4');
  // Prüfen: keine Tonspur mehr vorhanden (vor dem Unterlegen der Musik)
  let check = '';
  const onCheck = ({ message }) => { check += message + '\n'; };
  ff.on('log', onCheck);
  await ff.exec(['-hide_banner', '-i', 'out.mp4']).catch(() => {});
  ff.off('log', onCheck);
  if (/Audio:/i.test(check)) throw new Error('Tonspur noch vorhanden');
  if (music) {
    onStatus('Musik wird unterlegt …');
    await ff.writeFile('music.m4a', await fetchFile(`/musik/${music}.m4a?v=2`));
    const d = Number(duration) || 15;
    const fade = `afade=t=in:d=0.8,afade=t=out:st=${Math.max(0.5, d - 1.5).toFixed(2)}:d=1.5`;
    const mc = await ff.exec(['-i', 'out.mp4', '-stream_loop', '-1', '-i', 'music.m4a', '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy',
      '-c:a', 'aac', '-b:a', '128k', '-af', fade, '-shortest', '-movflags', '+faststart', 'final.mp4']);
    if (mc !== 0) throw new Error('Musik konnte nicht unterlegt werden');
    data = await ff.readFile('final.mp4');
    await ff.deleteFile('final.mp4').catch(() => {});
    await ff.deleteFile('music.m4a').catch(() => {});
  }
  const result = new File([data.slice()], music ? 'video-mit-musik.mp4' : 'video-ohne-ton.mp4', { type: 'video/mp4' }); // Kopie
  await ff.deleteFile(input).catch(() => {});
  await ff.deleteFile('out.mp4').catch(() => {});
  if (!result.size) throw new Error('Leeres Video');
  return result;
}

// ---------- Vorher → Nachher-Reel aus zwei Videos ----------
// Neuer Look (wie Buchungsseite & Beiträge): Archivo Black für Titel, Arimo/Helvetica für Text, Pillen-Schilder, neues Logo
const HEAD_FONT = '"Archivo Black", "Helvetica Neue", Arial, sans-serif';
const TEXT_FONT = 'Arimo, "Helvetica Neue", Helvetica, Arial, sans-serif';
let logoImg = null;
async function loadLogo() {
  if (!logoImg) logoImg = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = '/logo-light.png'; });
  return logoImg;
}
// NMY-Schriften fest laden (nicht von der Seite abhängig) – sonst würde der Browser eine Ersatzschrift ins Video schreiben
let fontsReady = null;
function loadFonts() {
  if (!fontsReady) fontsReady = Promise.all([['Archivo Black', '/fonts/archivo-black.woff2', '400'], ['Arimo', '/fonts/arimo.woff2', '400'], ['Arimo', '/fonts/arimo-bold.woff2', '700']]
    .map(async ([fam, url, weight]) => { try { const f = new FontFace(fam, `url(${url})`, { weight }); await f.load(); document.fonts.add(f); } catch { /* Ersatzschrift */ } }))
    .then(() => Promise.all([document.fonts.load(`400 80px ${HEAD_FONT}`), document.fonts.load(`400 30px ${TEXT_FONT}`)]).catch(() => {}));
  return fontsReady;
}
function pillPath(g, x, y, w, h) { const r = h / 2; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
async function drawLogo(g) {
  const logo = await loadLogo(); if (!logo) return;
  const h = 96, w = logo.width * h / logo.height;
  g.save(); g.shadowColor = 'rgba(0,0,0,0.25)'; g.shadowBlur = 14; g.drawImage(logo, 64, 210, w, h); g.restore();  // unterhalb der Instagram-Profilzeile
}

/** Beschriftung (transparentes PNG 1080x1920): Pillen-Schild unten links + Logo oben */
export async function labelPng(text) {
  await loadFonts();
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
  const g = c.getContext('2d');
  const label = text.toUpperCase();
  g.font = `400 32px ${TEXT_FONT}`;
  g.letterSpacing = '2px';
  const w = g.measureText(label).width + 64, x = 64, y = 1920 - 340, h = 72;
  g.fillStyle = 'rgba(241,240,237,0.95)'; pillPath(g, x, y, w, h); g.fill();
  g.fillStyle = '#3B3834'; g.textBaseline = 'middle'; g.fillText(label, x + 32, y + h / 2 + 1);
  await drawLogo(g);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  return new Uint8Array(await blob.arrayBuffer());
}

/**
 * Setzt Vorher- und Nachher-Video zu einem Reel zusammen (9:16, 30 fps, weicher Übergang, Beschriftung, ohne Originalton).
 * @returns {Promise<{file: File, duration: number}>}
 */
export async function combineBeforeAfter(before, after, { durBefore, durAfter, afterLabel = 'Direkt danach', music = null, text = '', label = '' } = {}, onStatus = () => {}) {
  onStatus('Videowerkzeug wird geladen …');
  const ff = await load();
  const tb = Math.max(2, Math.min(Number(durBefore) || 6, 12));
  const ta = Math.max(3, Math.min(Number(durAfter) || 8, 15));
  const fade = 0.4;
  await ff.writeFile('b.in', await fetchFile(before));
  await ff.writeFile('a.in', await fetchFile(after));
  await ff.writeFile('tb.png', await labelPng('Vorher'));
  await ff.writeFile('ta.png', await labelPng(afterLabel));
  const withText = !!String(text || '').trim();
  if (withText) await ff.writeFile('ov.png', await overlayPng(text, label));
  const total = tb + ta - fade;
  const onProg = ({ time }) => { if (time > 0) onStatus(`Vorher → Nachher wird erstellt … ${Math.min(99, Math.round((time / 1e6 / total) * 100))} %`); };
  ff.on('progress', onProg);
  const fit = 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,format=yuv420p';
  const filter = [
    `[0:v]trim=0:${tb},setpts=PTS-STARTPTS,${fit}[b0]`, '[b0][2:v]overlay=0:0[b1]',
    `[1:v]trim=0:${ta},setpts=PTS-STARTPTS,${fit}[a0]`, '[a0][3:v]overlay=0:0[a1]',
    withText
      ? `[b1][a1]xfade=transition=fade:duration=${fade}:offset=${(tb - fade).toFixed(2)},format=yuv420p[x];[4:v]format=rgba,fade=in:st=0.2:d=0.5:alpha=1[ov];[x][ov]overlay=0:0:shortest=1,format=yuv420p[v]`
      : `[b1][a1]xfade=transition=fade:duration=${fade}:offset=${(tb - fade).toFixed(2)},format=yuv420p[v]`,
  ].join(';');
  onStatus('Vorher → Nachher wird erstellt …');
  const code = await ff.exec(['-i', 'b.in', '-i', 'a.in', '-i', 'tb.png', '-i', 'ta.png', ...(withText ? ['-loop', '1', '-i', 'ov.png'] : []), '-filter_complex', filter, '-map', '[v]',
    '-c:v', 'libx264', '-preset', 'superfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', 'ba.mp4']);
  ff.off('progress', onProg);
  for (const f of ['b.in', 'a.in', 'tb.png', 'ta.png', 'ov.png']) await ff.deleteFile(f).catch(() => {});
  if (code !== 0) throw new Error('Vorher/Nachher-Video konnte nicht erstellt werden');
  const data = await ff.readFile('ba.mp4');
  await ff.deleteFile('ba.mp4').catch(() => {});
  let file = new File([data.slice()], 'vorher-nachher.mp4', { type: 'video/mp4' });
  if (music) file = await muteVideo(file, onStatus, { music, duration: total }); // Musik unterlegen
  return { file, duration: total };
}

// ---------- Schrift im Video & Startbild ----------
function wrapLines(g, text, maxW) {
  const words = String(text).replace(/_/g, '').split(/\s+/); const lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  return lines.slice(0, 4);
}

/** Hook-Text als transparentes PNG (1080x1920), im oberen Drittel – innerhalb des Bereichs, den Instagram anzeigt */
export async function overlayPng(text, label = '', { top = false } = {}) {
  await loadFonts();
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
  const g = c.getContext('2d');
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  // top: Sprech-Reels – Text höher und kleiner, damit das Gesicht frei bleibt
  let y = top ? 425 : 520;
  if (label) {
    g.font = `400 28px ${TEXT_FONT}`; g.letterSpacing = '2px';
    const t = label.toUpperCase(), w = g.measureText(t).width + 56;
    g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 12;
    pillPath(g, 64, y - 46, w, 62); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke();
    g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(t, 92, y - 14); g.restore(); g.textBaseline = 'alphabetic'; y += 100;
  }
  g.letterSpacing = '-3px';
  const fs = top ? 74 : 92;
  g.font = `400 ${fs}px ${HEAD_FONT}`; g.fillStyle = '#fff';
  g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 26; g.shadowOffsetY = 2;
  for (const l of wrapLines(g, text, 950).slice(0, top ? 2 : 4)) { g.fillText(l, 64, y); y += fs + 4; }
  g.shadowColor = 'transparent'; g.letterSpacing = '0px';
  await drawLogo(g);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  return new Uint8Array(await blob.arrayBuffer());
}

/** Einzelvideo: ins Reel-Format bringen, Text über die ganze Länge einblenden, Originalton entfernen (optional Musik / Originalton behalten) */
export async function videoWithText(file, { text, label = '', duration = null, music = null, keepAudio = false, top = false } = {}, onStatus = () => {}) {
  if (!String(text || '').trim()) return keepAudio ? file : muteVideo(file, onStatus, { music, duration });
  onStatus('Videowerkzeug wird geladen …');
  const ff = await load();
  const d = Math.min(Number(duration) || 15, 90);
  await ff.writeFile('s.in', await fetchFile(file));
  await ff.writeFile('ov.png', await overlayPng(text, label, { top }));
  const onProg = ({ time }) => { if (time > 0) onStatus(`Schrift wird eingefügt … ${Math.min(99, Math.round((time / 1e6 / d) * 100))} %`); };
  ff.on('progress', onProg);
  // Text bleibt das ganze Reel über stehen (wer später einsteigt, sieht ihn auch)
  const filter = `[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,format=yuv420p[v0];` +
    `[1:v]format=rgba,fade=in:st=0.2:d=0.5:alpha=1[ov];[v0][ov]overlay=0:0:shortest=1,format=yuv420p[v]`;
  onStatus('Schrift wird eingefügt …');
  const audio = keepAudio ? ['-map', '0:a?', '-c:a', 'aac', '-b:a', '160k'] : ['-an'];
  const code = await ff.exec(['-i', 's.in', '-loop', '1', '-i', 'ov.png', '-filter_complex', filter, '-map', '[v]', ...audio, '-t', String(d),
    '-c:v', 'libx264', '-preset', 'superfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', 'tx.mp4']);
  ff.off('progress', onProg);
  await ff.deleteFile('s.in').catch(() => {}); await ff.deleteFile('ov.png').catch(() => {});
  if (code !== 0) throw new Error('Schrift konnte nicht eingefügt werden');
  const data = await ff.readFile('tx.mp4'); await ff.deleteFile('tx.mp4').catch(() => {});
  let out = new File([data.slice()], 'video-mit-text.mp4', { type: 'video/mp4' });
  if (music && !keepAudio) out = await muteVideo(out, onStatus, { music, duration: d });
  return out;
}

/** Standbild aus einem Video (für das Startbild), als JPEG */
export async function frameFromVideo(file, atSec = 1, { maxEdge = 0 } = {}) {
  const v = document.createElement('video');
  const url = URL.createObjectURL(file);
  v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
  try {
    await withTimeout(new Promise(res => { v.onloadeddata = res; v.onerror = res; }), 8000);
    const d = v.duration || 2;
    const W = v.videoWidth || 1080, H = v.videoHeight || 1920;
    const k = maxEdge ? Math.min(1, maxEdge / Math.max(W, H)) : 1; // kleineres Bild spart Speicher auf dem iPhone
    const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
    const ctx = c.getContext('2d', { willReadFrequently: true });
    // Mehrere Zeitpunkte probieren: schwarze Bilder (noch nicht dekodiert / Abblende) werden übersprungen
    for (const at of [atSec, atSec + 0.8, d / 2, d * 0.7]) {
      const t = Math.min(Math.max(0.1, at), Math.max(0.1, d - 0.2));
      await withTimeout(new Promise(res => { v.onseeked = res; v.currentTime = t; }), 5000);
      if (v.requestVideoFrameCallback) await withTimeout(new Promise(res => v.requestVideoFrameCallback(() => res())), 600);
      else await new Promise(res => setTimeout(res, 150));
      ctx.drawImage(v, 0, 0, c.width, c.height);
      const sm = document.createElement('canvas'); sm.width = 48; sm.height = 48; // Helligkeit an Miniatur prüfen
      const sc = sm.getContext('2d'); sc.drawImage(c, 0, 0, 48, 48);
      const px = sc.getImageData(0, 0, 48, 48).data;
      let sum = 0; for (let i = 0; i < px.length; i += 4) sum += px[i] + px[i + 1] + px[i + 2];
      if (sum / (px.length / 4 * 3) > 14) break;
    }
    return await withTimeout(new Promise(r => c.toBlob(r, 'image/jpeg', 0.92)), 8000, null);
  } finally {
    // Video-Dekoder sofort freigeben (iPhone hat nur wenige)
    v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url);
  }
}

// ---------- „Text hinter dir“ (wie in CapCut) ----------
// Die Person wird direkt auf dem Handy freigestellt (MediaPipe, kostenlos, das Video verlässt das Handy nicht).
// Ebenen: Video → großer Text → du (freigestellt) → Logo. Kodierung per WebCodecs (H.264) + mp4-muxer, Ton danach per ffmpeg.
const MP_VER = '0.10.14';
const MUXER_URL = 'https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.mjs';
const FPS = 30, W = 1080, H = 1920, SEG_W = 288, SEG_H = 512;
let segPromise = null, segClock = 0; // MediaPipe verlangt fortlaufend steigende Zeitstempel (auch über mehrere Videos hinweg)
function loadSegmenter() {
  if (!segPromise) segPromise = (async () => {
    const { FilesetResolver, ImageSegmenter } = await import(`https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VER}/vision_bundle.mjs`);
    const files = await FilesetResolver.forVisionTasks(`https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VER}/wasm`);
    const opts = delegate => ({ baseOptions: { modelAssetPath: '/vendor/mediapipe/selfie_segmenter.tflite', delegate }, runningMode: 'VIDEO', outputConfidenceMasks: true, outputCategoryMask: false });
    try { return await ImageSegmenter.createFromOptions(files, opts('GPU')); } catch { return ImageSegmenter.createFromOptions(files, opts('CPU')); }
  })().catch(e => { segPromise = null; throw e; });
  return segPromise;
}

/** Kann dieses Handy den Effekt? (iPhone ab iOS 16.4, aktuelles Android/Chrome) */
export function behindSupported() { return typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined'; }

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/** Wo steht die Person? (aus der Maske des ersten Bildes) → Kopf oben, Schulterlinie, Helligkeit hinter dem Text */
function analyseFrame(conf, px) {
  const rows = [];
  for (let y = 0; y < SEG_H; y++) { let n = 0; for (let x = 0; x < SEG_W; x++) if (conf[y * SEG_W + x] > 0.5) n++; rows.push(n / SEG_W); }
  const top = rows.findIndex(r => r > 0.02), sh = rows.findIndex((r, i) => i > top && r > 0.42);
  const k = H / SEG_H;
  return { conf, headTop: top < 0 ? null : top * k, shoulders: sh < 0 ? null : sh * k, lum: (y0, y1) => {
    let sum = 0, n = 0;
    for (let y = Math.max(0, Math.floor(y0 / k)); y < Math.min(SEG_H, Math.ceil(y1 / k)); y++) for (let x = 0; x < SEG_W; x += 2) {
      const i = y * SEG_W + x; if (conf[i] > 0.3) continue;
      sum += 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]; n++;
    }
    return n ? sum / n : 0;
  } };
}

/** Großes Schlagwort hinter dir – aber nur so, dass es LESBAR bleibt.
 * Die App probiert Größen und Höhen durch und prüft jeden Buchstaben: jeder bleibt zu mindestens 60 % sichtbar.
 * Geht das nirgends, wird das Schlagwort weggelassen – der Hook-Text unten bleibt immer voll lesbar. */
function behindTextLayer(text, info) {
  const word = String(text).replace(/_/g, '').toUpperCase().trim();
  const words = word.split(/\s+/).filter(Boolean);
  const meas = canvas(W, 10).getContext('2d');
  const wrap = size => {
    meas.font = `400 ${size}px ${HEAD_FONT}`; meas.letterSpacing = `${-size * 0.03}px`;
    const lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (meas.measureText(t).width > 980 && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line);
    return lines.every(l => meas.measureText(l).width <= 980) ? lines : null;
  };
  const TOP = 330; // unter Logo und Instagram-Kopfzeile
  const paint = (g, lines, size, y0, k = 1) => {
    g.font = `400 ${size * k}px ${HEAD_FONT}`; g.letterSpacing = `${-size * 0.03 * k}px`;
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    let y = (y0 + size * 0.8) * k; for (const l of lines) { g.fillText(l, (W / 2) * k, y); y += size * 0.96 * k; }
  };
  // Lesbarkeit: Wie viel jedes einzelnen Buchstabens liegt hinter der Person? (auf der Masken-Auflösung gerechnet)
  const k = SEG_W / W, tc = canvas(SEG_W, SEG_H), tg = tc.getContext('2d', { willReadFrequently: true });
  const check = (lines, size, y0) => {
    if (!info?.conf) return { ok: true, cv: 0 };
    tg.clearRect(0, 0, SEG_W, SEG_H); tg.fillStyle = '#000'; paint(tg, lines, size, y0, k);
    const d = tg.getImageData(0, 0, SEG_W, SEG_H).data;
    let all = 0, hid = 0, badLetters = 0, letters = 0;
    lines.forEach((l, li) => {
      const yA = Math.floor((y0 + li * size * 0.96) * k), yB = Math.min(SEG_H, Math.ceil((y0 + (li + 1) * size * 0.96) * k));
      const lw = tg.measureText(l).width, x0 = (W / 2) * k - lw / 2;
      for (let i = 0; i < l.length; i++) {
        if (l[i] === ' ') continue;
        const xa = Math.floor(x0 + tg.measureText(l.slice(0, i)).width), xb = Math.ceil(x0 + tg.measureText(l.slice(0, i + 1)).width);
        let a = 0, h = 0;
        for (let y = Math.max(0, yA); y < yB; y++) for (let x = Math.max(0, xa); x < Math.min(SEG_W, xb); x++) {
          const j = y * SEG_W + x; if (d[j * 4 + 3] > 128) { a++; if (info.conf[j] > 0.5) h++; }
        }
        if (!a) continue;
        letters++; all += a; hid += h; if (h / a > 0.4) badLetters++;
      }
    });
    const cv = all ? hid / all : 1;
    // lesbar: jeder Buchstabe bleibt zu mindestens 60 % sichtbar, insgesamt höchstens 20 % verdeckt
    return { ok: cv <= 0.2 && badLetters === 0, cv };
  };
  const ideal = info?.shoulders ? info.shoulders + 30 : TOP + 420; // Wortunterkante knapp über den Schultern
  let best = null;
  for (let size = 330; size >= 120; size -= 10) {
    const lines = wrap(size); if (!lines || lines.length > 2) continue;
    const blockH = lines.length * size * 0.96;
    for (let y0 = TOP; y0 + blockH <= 1150; y0 += 30) {
      const r = check(lines, size, y0); if (!r.ok) continue;
      // groß, nah an der Idealhöhe, und ein bisschen verdeckt (sonst kein Effekt)
      const score = size * (lines.length === 1 ? 1.15 : 1) - Math.abs(y0 + blockH - ideal) * 0.35 + (r.cv >= 0.03 ? 60 : 0);
      if (!best || score > best.score) best = { score, lines, size, y0, blockH, cv: r.cv };
    }
  }
  // Nichts lesbar möglich (du bist sehr nah dran) → Schlagwort weglassen. Nie über dein Gesicht legen.
  if (!best) return { canvas: canvas(1, 1), behind: false, dropped: true };
  const c = canvas(W, H), g = c.getContext('2d');
  // Kontrast: helle Wand → NMY-Dunkel, sonst Weiß mit Schatten
  const dark = info ? info.lum(best.y0, best.y0 + best.blockH) > 150 : false;
  g.fillStyle = dark ? '#141210' : '#fff';
  if (!dark) { g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 30; }
  paint(g, best.lines, best.size, best.y0);
  return { canvas: c, behind: true, dropped: false };
}

/** Vordere Ebene: Logo oben, Hook-Text unten links (oberhalb der Instagram-Bedienleiste) */
async function frontLayer(hook = '') {
  const c = canvas(W, H), g = c.getContext('2d');
  await drawLogo(g);
  if (String(hook).trim()) {
    const grad = g.createLinearGradient(0, 1080, 0, H);
    grad.addColorStop(0, 'rgba(20,18,16,0)'); grad.addColorStop(0.45, 'rgba(20,18,16,0.32)'); grad.addColorStop(1, 'rgba(20,18,16,0.5)');
    g.fillStyle = grad; g.fillRect(0, 1080, W, H - 1080);
    g.font = `400 66px ${HEAD_FONT}`; g.letterSpacing = '-2px'; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
    g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 24; g.shadowOffsetY = 2;
    const lines = wrapLines(g, hook, 860).slice(0, 2);
    let y = 1420 - (lines.length - 1) * 72;
    for (const l of lines) { g.fillText(l, 64, y); y += 72; }
  }
  return c;
}

async function openVideo(file) {
  const v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous';
  v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none';
  document.body.appendChild(v);
  v.src = URL.createObjectURL(file);
  await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error('Video konnte nicht gelesen werden')); setTimeout(res, 10000); });
  return v;
}
const seekTo = (v, t) => new Promise(res => {
  const done = () => { v.removeEventListener('seeked', done); clearTimeout(to); res(); };
  const to = setTimeout(done, 3000);
  v.addEventListener('seeked', done); v.currentTime = t;
});

/** Baut den Bild-Mischer für ein Video: draw(zeitMs) zeichnet ein fertiges Bild in .out */
async function compositor(v, big, hook) {
  await loadFonts();
  const seg = await loadSegmenter();
  let textL = null; const front = await frontLayer(hook);
  const out = canvas(W, H), g = out.getContext('2d');
  const small = canvas(SEG_W, SEG_H), sg = small.getContext('2d', { willReadFrequently: true });
  const maskC = canvas(SEG_W, SEG_H), mg = maskC.getContext('2d');
  const maskImg = mg.createImageData(SEG_W, SEG_H);
  const person = canvas(W, H), pg = person.getContext('2d');
  // Hochkant-Ausschnitt (9:16) aus dem Original
  const vw = v.videoWidth, vh = v.videoHeight, s = Math.max(W / vw, H / vh);
  const sw = W / s, sh = H / s, sx = (vw - sw) / 2, sy = (vh - sh) / 2;
  let prev = null;
  const draw = () => {
    sg.drawImage(v, sx, sy, sw, sh, 0, 0, SEG_W, SEG_H);
    let conf = null;
    segClock += 34;
    seg.segmentForVideo(small, segClock, r => {
      const masks = r.confidenceMasks || [];
      const m = masks.length > 1 ? masks[1] : masks[0]; // Person
      conf = m ? m.getAsFloat32Array().slice() : null;
      masks.forEach(x => x.close && x.close());
    });
    if (conf) {
      if (prev && prev.length === conf.length) for (let i = 0; i < conf.length; i++) conf[i] = conf[i] * 0.7 + prev[i] * 0.3; // weniger Flackern
      prev = conf;
      const d = maskImg.data;
      for (let i = 0; i < conf.length; i++) { const a = Math.min(1, Math.max(0, (conf[i] - 0.35) / 0.3)); d[i * 4 + 3] = a * 255; }
      mg.putImageData(maskImg, 0, 0);
    }
    if (!textL) textL = behindTextLayer(big, conf ? analyseFrame(conf, sg.getImageData(0, 0, SEG_W, SEG_H).data) : null);
    g.drawImage(v, sx, sy, sw, sh, 0, 0, W, H);
    if (textL.behind) g.drawImage(textL.canvas, 0, 0);
    if (conf && textL.behind) {
      pg.globalCompositeOperation = 'copy'; pg.imageSmoothingQuality = 'high'; pg.drawImage(maskC, 0, 0, W, H);
      pg.globalCompositeOperation = 'source-in'; pg.drawImage(v, sx, sy, sw, sh, 0, 0, W, H);
      g.drawImage(person, 0, 0);
    }
    g.drawImage(front, 0, 0);
  };
  return { out, draw, info: () => textL };
}

/** Vorschau: ein einzelnes Bild mit Effekt (als Bild-URL) */
export async function behindPreview(file, { big, hook = '' }, at = 1) {
  const v = await openVideo(file);
  try {
    const c = await compositor(v, big, hook);
    await seekTo(v, Math.min(at, Math.max(0, (v.duration || 2) - 0.2)));
    c.draw();
    return { url: c.out.toDataURL('image/jpeg', 0.85), dropped: !!c.info()?.dropped };
  } finally { URL.revokeObjectURL(v.src); v.remove(); }
}

/** Ganzes Video mit „Text hinter dir“ – mit Originalton (keepAudio), NMY-Musik (music) oder ohne Ton */
export async function behindVideo(file, { big, hook = '', duration = null, keepAudio = false, music = null } = {}, onStatus = () => {}) {
  if (!behindSupported()) throw new Error('Dieses Handy kann den Effekt „Text hinter dir“ nicht – bitte ohne Effekt einplanen.');
  onStatus('Effekt wird vorbereitet …');
  const v = await openVideo(file);
  try {
    const { Muxer, ArrayBufferTarget } = await import(MUXER_URL);
    const c = await compositor(v, big, hook);
    let cfg = null;
    for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42002a']) {
      const t = { codec, width: W, height: H, bitrate: 12e6, framerate: FPS };
      try { if ((await VideoEncoder.isConfigSupported(t)).supported) { cfg = t; break; } } catch { /* nächster */ }
    }
    if (!cfg) throw new Error('Dieses Handy kann den Effekt „Text hinter dir“ nicht – bitte ohne Effekt einplanen.');
    const target = new ArrayBufferTarget();
    const muxer = new Muxer({ target, video: { codec: 'avc', width: W, height: H, frameRate: FPS }, fastStart: 'in-memory' });
    let encErr = null;
    const enc = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: e => (encErr = e) });
    enc.configure(cfg);
    const d = Math.min(Number(duration) || v.duration || 15, 90), n = Math.max(1, Math.floor(d * FPS));
    for (let i = 0; i < n; i++) {
      if (encErr) throw encErr;
      await seekTo(v, i / FPS);
      c.draw();
      const vf = new VideoFrame(c.out, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
      enc.encode(vf, { keyFrame: i % (FPS * 2) === 0 }); vf.close();
      while (enc.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 4));
      if (i % 6 === 0) onStatus(`Text hinter dir … ${Math.round((i / n) * 100)} %`);
    }
    await enc.flush(); enc.close(); muxer.finalize();
    if (encErr) throw encErr;
    const silent = new File([target.buffer], 'behind.mp4', { type: 'video/mp4' });
    if (music && !keepAudio) return muteVideo(silent, onStatus, { music, duration: d });
    if (!keepAudio) return silent;
    onStatus('Ton wird angelegt …');
    const ff = await load();
    await ff.writeFile('bv.mp4', new Uint8Array(target.buffer));
    await ff.writeFile('bs.in', await fetchFile(file));
    const code = await ff.exec(['-i', 'bv.mp4', '-i', 'bs.in', '-map', '0:v', '-map', '1:a?', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', 'bo.mp4']);
    if (code !== 0) throw new Error('Ton konnte nicht angelegt werden');
    const data = await ff.readFile('bo.mp4');
    for (const f of ['bv.mp4', 'bs.in', 'bo.mp4']) await ff.deleteFile(f).catch(() => {});
    return new File([data.buffer], 'reel.mp4', { type: 'video/mp4' });
  } finally { URL.revokeObjectURL(v.src); v.remove(); }
}
