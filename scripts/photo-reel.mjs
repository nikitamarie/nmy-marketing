// Vorher/Nachher-Reel aus zwei Fotos: sanfter Zoom, Wisch-Übergang, Text in NMY-Schrift über die ganze Länge,
// dazu eigene NMY-Musik (Standard „glow“ für Ergebnisse; „-“ = ohne Ton).
// Aufruf: node scripts/photo-reel.mjs <vorher.jpg> <nachher.jpg> "<Text>" "<Label>" <ausgabe.mp4> [Nachher-Beschriftung] [Musik]
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright');
const [before, after, text, label, out, afterLabel = 'Direkt danach', music = 'glow'] = process.argv.slice(2);
const PUB = new URL('../app/public/', import.meta.url).pathname;
const tmp = mkdtempSync(join(tmpdir(), 'reel-'));
const types = { '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.html': 'text/html', '.css': 'text/css' };
const srv = createServer((q, r) => {
  const rel = decodeURIComponent(q.url.split('?')[0]);
  let body; try { body = readFileSync(join(PUB, rel)); } catch { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[extname(rel)] || 'application/octet-stream' }); r.end(body);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const port = srv.address().port;
const b = await chromium.launch(); const page = await b.newPage();
await page.goto(`http://127.0.0.1:${port}/leer`).catch(() => {}); // nur für den Ursprung (Schriften, video.js)
const pngs = await page.evaluate(async ({ text, label, afterLabel }) => {
  const v = await import('/video.js');
  const ov = Array.from(await v.overlayPng(text, label));
  // Beschriftungs-Pille unten links („Vorher“ / „Direkt danach“), gleiche Schrift wie die App
  await document.fonts.load('700 30px Arimo');
  const tag = async t => { const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const g = c.getContext('2d');
    g.font = '700 30px Arimo, Arial, sans-serif'; g.letterSpacing = '3px'; const s = t.toUpperCase(), w = g.measureText(s).width + 60;
    const x = 64, y = 1520, h = 64; g.fillStyle = 'rgba(241,240,237,0.95)'; g.beginPath(); g.roundRect(x, y, w, h, 32); g.fill();
    g.fillStyle = '#3B3834'; g.textBaseline = 'middle'; g.fillText(s, x + 30, y + h / 2 + 1);
    return Array.from(new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/png'))).arrayBuffer())); };
  return { ov, t1: await tag('Vorher'), t2: await tag(afterLabel) };
}, { text, label, afterLabel });
await b.close(); srv.close();
writeFileSync(join(tmp, 'ov.png'), Buffer.from(pngs.ov)); writeFileSync(join(tmp, 't1.png'), Buffer.from(pngs.t1)); writeFileSync(join(tmp, 't2.png'), Buffer.from(pngs.t2));
// Bild 1: 3,2 s, Bild 2: 4,8 s, Übergang 0,5 s → ca. 7,5 s
const A = 3.2, B = 4.8, X = 0.5, T = A + B - X;
// Querformat/fast quadratisch: ganzes Foto zeigen (nichts abschneiden) auf weichgezeichnetem Hintergrund; Hochformat: füllend
const size = f => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f], { encoding: 'utf8' }).trim().split(',').map(Number);
const fitFor = f => { const [w, h] = size(f); return w / h > 0.7
  ? `split[bg][fg];[bg]scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,boxblur=60:3,eq=brightness=-0.12[bb];[fg]scale=2160:-2[ff];[bb][ff]overlay=0:'min(1440,H-h-560)'`
  : 'scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840'; };
const kb = (dur, z0, z1, f) => `${fitFor(f)},zoompan=z='${z0}+(${z1}-${z0})*on/${Math.round(dur * 30)}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${Math.round(dur * 30)}:s=1080x1920:fps=30,format=yuv420p`;
execFileSync('ffmpeg', ['-v', 'error', '-y',
  '-loop', '1', '-t', String(A), '-i', before, '-loop', '1', '-t', String(B), '-i', after,
  '-loop', '1', '-i', join(tmp, 'ov.png'), '-loop', '1', '-i', join(tmp, 't1.png'), '-loop', '1', '-i', join(tmp, 't2.png'),
  '-filter_complex',
  `[0:v]${kb(A, 1.0, 1.05, before)}[a];[1:v]${kb(B, 1.06, 1.0, after)}[b];[a][b]xfade=transition=wipeleft:duration=${X}:offset=${A - X}[ab];` +
  `[ab][3:v]overlay=0:0:enable='lt(t,${A - X / 2})'[s1];[s1][4:v]overlay=0:0:enable='gte(t,${A - X / 2})'[s2];` +
  `[2:v]format=rgba,fade=t=in:st=0:d=0.4:alpha=1[ov];[s2][ov]overlay=0:0:shortest=0,trim=duration=${T},format=yuv420p[v]`,
  '-map', '[v]', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-r', '30', '-movflags', '+faststart', music === '-' ? out : join(tmp, 'v.mp4')]);
if (music !== '-') { // Musik weich ein- und ausblenden (wie in der App)
  const track = new URL(`../assets/musik/${music}.m4a`, import.meta.url).pathname;
  execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-i', join(tmp, 'v.mp4'), '-stream_loop', '-1', '-i', track, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy',
    '-c:a', 'aac', '-b:a', '128k', '-af', `afade=t=in:d=0.8,afade=t=out:st=${Math.max(0.5, T - 1.5).toFixed(2)}:d=1.5`, '-shortest', '-movflags', '+faststart', out]);
}
console.log('fertig', out, T.toFixed(1) + ' s');
