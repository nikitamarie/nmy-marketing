#!/usr/bin/env python3
"""NMY-Musik, Teil 3: Trend-Pop-Titel (eigene Kompositionen, frei von fremden Rechten).

Angelehnt an aktuelle Genres (Nu-Disco, 80s-Synthpop, Amapiano, Afrobeats, UK Garage, Future Bass,
Reggaeton, Tech House) – Genres und Akkordfolgen sind frei; alle Melodien sind hier neu geschrieben.
Drums, Bässe und Synths werden hier per Code synthetisiert; Klavier, Gitarre, Stimme, Marimba usw. kommen
aus MuseScore_General (MIT / CC0 / Public Domain, Debian-Paket musescore-general-soundfont).

Jeder Titel startet direkt mit dem Hook (Reels nutzen nur die ersten Sekunden).

  python3 scripts/musik3.py <ausgabeordner> [titel ...]
"""
import os, subprocess, sys, tempfile
import numpy as np, mido
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
from pedalboard import Pedalboard, Reverb, Delay, Compressor, Limiter, HighpassFilter, LowpassFilter, Chorus, HighShelfFilter

SR = 44100
SF = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3'
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
rng = np.random.default_rng(7)


def midi(n):
    if isinstance(n, (int, np.integer)): return int(n)
    p, i = NOTE[n[0]], 1
    while i < len(n) and n[i] in '#b': p += 1 if n[i] == '#' else -1; i += 1
    return p + 12 * (int(n[i:]) + 1)


def hz(m): return 440.0 * 2 ** ((midi(m) - 69) / 12)
def mel(s): return [(float(a), float(b), x) for x, a, b in (t.split(':') for t in s.split())]
def chord(s): return [midi(x) for x in s.split()]


# ---------------- DSP-Bausteine ----------------
def _sos(kind, fc, order=2):
    if kind == 'band': return butter(order, [max(20, fc[0]), min(fc[1], SR * 0.45)], 'band', fs=SR, output='sos')
    return butter(order, min(max(fc, 20), SR * 0.45), kind, fs=SR, output='sos')
def lp(x, fc, o=2): return sosfilt(_sos('low', fc, o), x, axis=0)
def hp(x, fc, o=2): return sosfilt(_sos('high', fc, o), x, axis=0)
def bp(x, lo, hi, o=2): return sosfilt(_sos('band', (lo, hi), o), x, axis=0)
def noise(n): return rng.uniform(-1, 1, n)
def tt(d): return np.arange(int(d * SR)) / SR


TABLES = {}
def table(wave, f):
    nh = max(1, min(160, int(14000 / max(f, 20))))
    key = (wave, nh)
    if key not in TABLES:
        N, k = 2048, np.arange(1, nh + 1)
        ph = np.arange(N) / N
        amps = {'saw': 1 / k, 'square': np.where(k % 2 == 1, 1 / k, 0),
                'tri': np.where(k % 2 == 1, (-1.0) ** ((k - 1) // 2) / k ** 2, 0)}.get(wave, (k == 1) * 1.0)
        x = (amps[:, None] * np.sin(2 * np.pi * k[:, None] * ph[None, :])).sum(0)
        TABLES[key] = x / np.abs(x).max()
    return TABLES[key]


def osc(f, n, wave='saw', ph0=None):
    f = np.broadcast_to(np.asarray(f, float), (n,))
    tab = table(wave, float(f.max()))
    ph = (np.cumsum(f) / SR + (rng.random() if ph0 is None else ph0)) % 1.0
    idx = ph * 2048; i0 = idx.astype(int); fr = idx - i0
    return tab[i0] * (1 - fr) + tab[(i0 + 1) % 2048] * fr


def adsr(hold, a=0.005, d=0.1, s=0.7, r=0.1):
    nh, nr = max(2, int(hold * SR)), max(2, int(r * SR))
    t = np.arange(nh) / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4)))
    return np.concatenate([e, e[-1] * np.exp(-np.arange(nr) / SR / (r / 4))])


def pan2(x, pan=0.0):
    if x.ndim == 2: return x
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1) * np.sqrt(2)


# ---------------- Instrumente (Synth) ----------------
def v_pluck(f, dur, bright=5000, dark=400, decay=0.16, wave='saw', det=0.006, sus=0.0):
    e = adsr(dur, 0.002, decay, sus, 0.08); n = len(e)
    x = 0.55 * osc(f, n, wave) + 0.45 * osc(f * (1 + det), n, 'square' if wave == 'saw' else wave)
    fe = np.exp(-np.arange(n) / SR / (decay * 0.7))
    lo = lp(x, dark)
    return (lo + (lp(x, bright) - lo) * fe) * e


def v_saws(f, dur, voices=7, spread=0.16, cut=3200, a=0.01, d=0.3, s=0.85, r=0.25, bright_env=0.0):
    e = adsr(dur, a, d, s, r); n = len(e)
    det = np.linspace(-spread, spread, voices)
    L = sum(osc(f * 2 ** (dt / 12), n) for dt in det[0::2]) / np.sqrt(len(det[0::2]))
    R = sum(osc(f * 2 ** (dt / 12), n) for dt in det[1::2]) / np.sqrt(len(det[1::2]))
    st = np.stack([L, R], 1)
    y = lp(st, cut)
    if bright_env:
        fe = np.exp(-np.arange(n) / SR / bright_env)[:, None]
        y = y + (lp(st, min(cut * 3, 16000)) - y) * fe
    return y * e[:, None]


def v_lead(f, dur, cut=4200, vib=0.005, wave_mix=0.5, a=0.008, r=0.12):
    e = adsr(dur, a, 0.25, 0.75, r); n = len(e)
    t = np.arange(n) / SR
    fv = f * (1 + vib * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - 0.18) / 0.2, 0, 1))
    x = wave_mix * osc(fv, n, 'square') + (1 - wave_mix) * osc(fv * 1.003, n, 'saw')
    return lp(x, cut) * e


def v_bass(f, dur, cut=800, wave='saw', decay=0.18, sus=0.55, sub=0.7, fenv=1500):
    e = adsr(dur, 0.003, decay, sus, 0.05); n = len(e)
    x = osc(f, n, wave)
    fe = np.exp(-np.arange(n) / SR / decay)
    lo = lp(x, cut)
    y = lo + (lp(x, cut + fenv) - lo) * fe
    return (y + sub * osc(f, n, 'sine')) * e


def v_808(f, dur, glide_from=None, drive=1.8, r=0.1):
    e = adsr(dur, 0.004, 0.8, 0.7, r); n = len(e)
    fr = np.full(n, f)
    if glide_from:
        g = int(0.07 * SR); fr[:g] = glide_from * (f / glide_from) ** (np.arange(g) / g)
    y = np.tanh(drive * osc(fr, n, 'sine', 0.0)) / np.tanh(drive)
    return y * e


def v_pad(f, dur, cut=1800, a=0.25, r=0.6):
    return v_saws(f, dur, voices=6, spread=0.12, cut=cut, a=a, d=0.5, s=0.9, r=r) * 0.8


def v_bell(f, dur):
    t = tt(dur + 1.2)
    y = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.25) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.08)
    return y * np.exp(-t / 0.6) * np.minimum(1, t / 0.002)


# ---------------- Drums (Synth) ----------------
def d_kick(f0=48, fhi=165, dec=0.32, click=0.35, drive=2.2, pdec=0.032):
    t = tt(dec * 1.8)
    f = f0 + (fhi - f0) * np.exp(-t / pdec)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / dec)
    y = np.tanh(drive * y) / np.tanh(drive)
    return y + hp(noise(len(t)), 2500) * np.exp(-t / 0.004) * click


def d_snare(tone=195, dec=0.15, nz=0.75, length=0.45):
    t = tt(length)
    body = np.sin(2 * np.pi * np.cumsum(tone * (1 + 0.35 * np.exp(-t / 0.012))) / SR) * np.exp(-t / 0.06)
    return 0.6 * body + nz * bp(noise(len(t)), 1200, 9000) * np.exp(-t / dec)


def d_clap(tail=0.12, lo=900, hi=3200):
    t = tt(0.55); env = np.zeros_like(t)
    for o in (0, 0.011, 0.022):
        env += (t >= o) * np.exp(-np.maximum(0, t - o) / 0.005)
    env += (t >= 0.03) * 0.65 * np.exp(-np.maximum(0, t - 0.03) / tail)
    return bp(noise(len(t)), lo, hi) * env * 1.6


def d_hat(dec=0.032, fc=7500):
    t = tt(max(0.08, dec * 6))
    return hp(noise(len(t)), fc, 4) * np.exp(-t / dec)


def d_shaker():
    t = tt(0.13)
    return bp(noise(len(t)), 4500, 12000) * np.minimum(1, t / 0.014) * np.exp(-t / 0.045)


def d_rim(f=1700):
    t = tt(0.12)
    return (0.5 * np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 0.48 * t)) * np.exp(-t / 0.016) + 0.5 * hp(noise(len(t)), 3000) * np.exp(-t / 0.003)


def d_tom(f=200, dec=0.16):
    t = tt(0.5)
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 0.4 * np.exp(-t / 0.015))) / SR) * np.exp(-t / dec)


def d_log(f, dur=0.4):
    """Amapiano-Log-Drum: holziger Anschlag, Tonhöhe fällt, warm gesättigt"""
    t = tt(dur + 0.15)
    fr = f * (1 + 0.8 * np.exp(-t / 0.01))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    y = (np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * np.exp(-t / (dur * 0.7))
    y = np.tanh(2.0 * y) / np.tanh(2.0)
    return y + 0.25 * bp(noise(len(t)), 300, 2500) * np.exp(-t / 0.006)


def d_crash(length=2.2):
    t = tt(length)
    return (hp(noise(len(t)), 4500, 2) * 0.8 + bp(noise(len(t)), 2500, 9000) * 0.4) * np.exp(-t / 0.7) * np.minimum(1, t / 0.002)


def d_impact():
    t = tt(1.6)
    return np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-t / 0.08)) / SR) * np.exp(-t / 0.5)


def d_riser(dur):
    n = int(dur * SR); x = noise(n); r = np.linspace(0, 1, n)
    y = lp(x, 900) * (1 - r) + hp(x, 2500) * r
    return y * r ** 2.2


def d_snap():
    t = tt(0.2)
    return bp(noise(len(t)), 1800, 6000) * np.exp(-t / 0.03) * 1.3


# ---------------- Song ----------------
class Song:
    def __init__(s, id, bpm, sec, swing=0.0):
        s.id, s.bpm, s.sec, s.swing = id, bpm, sec, swing
        s.bars = len(sec)
        s.spb = 60 / bpm * SR
        s.N = int(s.bars * 4 * s.spb) + 4 * SR
        s.bus, s.kicks, s.sfn = {}, [], {}

    def at(s, bar): return s.sec[bar] if 0 <= bar < s.bars else '-'

    def pos(s, bar, step):
        sw = s.swing if int(np.floor(step)) % 2 == 1 and step == int(step) else 0
        return int(((bar * 16 + step + sw) / 4) * s.spb)

    def dur(s, steps): return steps / 4 * 60 / s.bpm

    def put(s, bus, x, at, gain=1.0, pan=0.0):
        x = pan2(np.asarray(x, float), pan) * gain
        b = s.bus.setdefault(bus, np.zeros((s.N, 2)))
        if at >= s.N: return
        end = min(s.N, at + len(x)); b[at:end] += x[:end - at]

    def hit(s, bus, x, bar, step, gain=1.0, pan=0.0, hum=0.08):
        s.put(bus, x, s.pos(bar, step), gain * (1 + hum * rng.uniform(-1, 1)), pan)
        if bus == 'kick': s.kicks.append(s.pos(bar, step))

    def notes(s, bus, fn, bar, items, transpose=0, gain=1.0, pan=0.0, **kw):
        for st, ln, n in items:
            s.put(bus, fn(hz(midi(n) + transpose), s.dur(ln), **kw), s.pos(bar, st), gain, pan)

    def sf(s, part, program, bar, step, steps, note, vel=90):
        s.sfn.setdefault(part, (program, []))[1].append((bar * 16 + step, steps, midi(note), vel))

    def render_sf(s, tmp):
        for part, (prog, evs) in s.sfn.items():
            mf = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); mf.tracks.append(tr)
            tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(s.bpm), time=0))
            tr.append(mido.Message('program_change', program=prog, channel=0, time=0))
            msgs = []
            for st, ln, m, v in evs:
                sw = s.swing if st == int(st) and int(st) % 2 == 1 else 0
                a = int((st + sw) * 120); msgs += [(a, 1, m, v), (a + max(10, int(ln * 120) - 4), 0, m, 0)]
            msgs.sort(key=lambda e: (e[0], e[1]))
            last = 0
            for a, on, m, v in msgs:
                tr.append(mido.Message('note_on' if on else 'note_off', note=m, velocity=v, channel=0, time=a - last)); last = a
            mid, wav = os.path.join(tmp, f'{s.id}_{part}.mid'), os.path.join(tmp, f'{s.id}_{part}.wav')
            mf.save(mid)
            subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.6', '-r', str(SR), '-o', 'synth.reverb.active=0', '-o', 'synth.chorus.active=0',
                            '-F', wav, SF, mid], check=True, capture_output=True)
            _, a = wavfile.read(wav)
            a = a.astype(float) / (32768 if a.dtype == np.int16 else 1)
            s.put(part, a[:s.N], 0)

    def duck(s, bus, depth=0.6, rel=0.12):
        if bus not in s.bus or not s.kicks: return
        c = np.zeros(s.N); L = int(rel * 4 * SR)
        shape = np.exp(-np.arange(L) / SR / rel); shape[:int(0.004 * SR)] = np.linspace(0, 1, int(0.004 * SR))
        for k in sorted(set(s.kicks)):
            e = min(s.N, k + L); c[k:e] = np.maximum(c[k:e], shape[:e - k])
        s.bus[bus] *= (1 - depth * c)[:, None]

    def fx(s, bus, board):
        if bus in s.bus: s.bus[bus] = board(s.bus[bus].T.astype(np.float32), SR).T.astype(float)


# Pegel je Rolle (RMS in dB, gemessen nur dort, wo die Spur spielt) → automatisch ausgewogener Mix
LEVEL = {'kick': -14.5, 'clap': -19, 'snare': -18, 'hat': -26, 'ohat': -26, 'shaker': -28, 'perc': -24, 'rim': -25,
         'bass': -18.5, '808': -17.5, 'log': -18, 'chords': -20.5, 'pad': -24, 'stab': -20.5, 'lead': -18, 'vox': -20,
         'arp': -24, 'guitar': -22, 'piano': -20, 'keys': -22, 'bell': -27, 'strings': -24, 'fx': -26, 'crash': -28, 'riser': -27}


def active_rms(x):
    m = np.abs(x).mean(1) if x.ndim == 2 else np.abs(x)
    fr = 2048; n = len(m) // fr
    if n == 0: return 1e-9
    e = np.sqrt((x[:n * fr].reshape(n, fr, -1) ** 2).mean((1, 2)))
    th = e.max() * 10 ** (-40 / 20)
    return float(np.sqrt((e[e > th] ** 2).mean())) if (e > th).any() else 1e-9


def master(s, out_m4a, tmp, length=60.0, extra=None):
    mix = np.zeros((s.N, 2))
    for name, b in s.bus.items():
        role = name.split('_')[0]
        target = LEVEL.get(role, -24) + (extra or {}).get(name, 0)
        r = active_rms(b)
        g = 10 ** (target / 20) / r
        if role in ('bass', '808', 'log'): b = np.tanh(b * g * 2.2) / 2.2 / g * 0.85 + b * 0.15
        mix += b * g
    board = Pedalboard([HighpassFilter(28), Compressor(threshold_db=-14, ratio=2.2, attack_ms=12, release_ms=140),
                        HighShelfFilter(cutoff_frequency_hz=9000, gain_db=1.5), Limiter(threshold_db=-2.0, release_ms=120)])
    y = board(mix.T.astype(np.float32), SR).T
    end = min(len(y), int(length * SR))
    y = y[:end]
    wav = os.path.join(tmp, s.id + '_mix.wav')
    wavfile.write(wav, SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))
    fo = max(0, end / SR - 2.5)
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', wav, '-af',
                    f'afade=t=in:st=0:d=0.01,loudnorm=I=-14:TP=-1.2:LRA=9,afade=t=out:st={fo:.2f}:d=2.5',
                    '-ar', '44100', '-c:a', 'aac', '-b:a', '192k', out_m4a], check=True)


def bars_of(s, letters): return [b for b in range(s.bars) if s.at(b) in letters]


def drops(s):
    """Takte, an denen ein Drop (D) neu beginnt – dort Crash + Impact"""
    return [b for b in range(s.bars) if s.at(b) == 'D' and s.at(b - 1) != 'D']


def build(s, kind='snare'):
    """Aufbau in U-Takten: Snare-Roll + Riser"""
    ub = bars_of(s, 'U')
    if not ub: return
    for i, b in enumerate(ub):
        k = i / max(1, len(ub) - 1)
        step = 4 if i < len(ub) // 2 else (2 if i < len(ub) - 1 else 1)
        for st in np.arange(0, 16, step):
            s.hit('snare', d_snare(dec=0.08), b, st, 0.35 + 0.65 * (k + st / 16 / len(ub)), 0, 0.02)
    groups, cur = [], [ub[0]]
    for b in ub[1:]:
        if b == cur[-1] + 1: cur.append(b)
        else: groups.append(cur); cur = [b]
    groups.append(cur)
    for g in groups:
        s.put('riser', d_riser(s.dur(16 * len(g))), s.pos(g[0], 0))


def impacts(s):
    for b in drops(s):
        s.hit('crash', d_crash(), b, 0, 1.0, 0, 0)
        if b > 0: s.hit('fx', d_impact(), b, 0, 1.0, 0, 0)


def standard_fx(s, rev=0.25):
    s.fx('snare', Pedalboard([Reverb(room_size=0.55, wet_level=0.18, dry_level=0.9, width=1)]))
    s.fx('clap', Pedalboard([Reverb(room_size=0.5, wet_level=0.2, dry_level=0.9, width=1)]))
    for b in ('lead', 'vox', 'arp', 'bell'):
        s.fx(b, Pedalboard([Delay(delay_seconds=60 / s.bpm * 0.75, feedback=0.28, mix=0.18), Reverb(room_size=0.6, wet_level=rev, dry_level=0.85, width=1)]))
    for b in ('chords', 'pad', 'strings', 'stab', 'piano', 'keys', 'guitar'):
        s.fx(b, Pedalboard([Reverb(room_size=0.7, wet_level=rev * 0.8, dry_level=0.9, width=1)]))


# ======================================================================
# 1 DISCO – Nu-Disco / Funk-Pop, 118 BPM, a-Moll
def song_disco():
    s = Song('disco', 118, 'DDDDDDDD' 'VVVVVVVV' 'BBUU' 'DDDDDDDD' 'E')
    prog = [('A2', 'A3 C4 E4 G4'), ('D2', 'D4 F4 A4 C5'), ('G2', 'G3 B3 D4 F#4'), ('C2', 'C4 E4 G4 B4')]
    lead = [mel('E5:0:2 G5:2:2 A5:4:4 G5:8:2 E5:10:2 D5:12:2 E5:14:2'),
            mel('F5:0:3 E5:3:1 D5:4:2 C5:6:2 A4:8:6 C5:14:2'),
            mel('D5:0:2 B4:2:2 D5:4:2 G5:6:4 F#5:10:2 E5:12:2 D5:14:2'),
            mel('E5:0:6 G5:6:2 E5:8:2 C5:10:2 B4:12:4')]
    for b in range(s.bars):
        sec = s.at(b); root, ch = prog[b % 4]; ch = chord(ch)
        if sec == 'E':
            s.hit('kick', d_kick(), b, 0); s.notes('bass', v_bass, b, [(0, 8, 'A1')], cut=600); continue
        if sec in 'DV':
            for st in (0, 4, 8, 12): s.hit('kick', d_kick(46, 150, 0.3), b, st)
            for st in (4, 12): s.hit('clap', d_clap(), b, st)
            for st in (2, 6, 10, 14): s.hit('ohat', d_hat(0.11), b, st, 0.8)
            for st in range(16): s.hit('hat', d_hat(0.025), b, st, 0.35 + 0.35 * (st % 2 == 1), 0.25)
            for st in (4, 12): s.hit('shaker', d_shaker(), b, st, 0.7, -0.3)
        if sec in 'DVU':
            for i, st in enumerate(range(0, 16, 2)):   # Oktav-Bass
                s.notes('bass', v_bass, b, [(st, 1.6, midi(root) + (12 if i % 2 else 0))], cut=700, decay=0.12, sus=0.3)
        if sec in 'DV':
            for st in (2, 3, 6, 10, 11, 14):   # Funk-Gitarre
                for n in ch[1:]: s.sf('guitar', 28, b, st, 0.7, n + 12, 75 + 20 * (st in (2, 10)))
        if sec in 'DB':
            for st in (0, 6, 12):
                for n in ch: s.sf('strings', 48, b, st, 3 if st < 12 else 4, n + 12, 82)
        if sec in 'BU':
            for n in ch: s.notes('pad', v_pad, b, [(0, 16, n)], cut=1200 + 600 * (sec == 'U'))
            s.notes('lead', v_pluck, b, lead[b % 4], gain=0.6, bright=2500)
        if sec == 'D':
            s.notes('lead', v_pluck, b, lead[b % 4], bright=6000, decay=0.22, sus=0.25)
            s.notes('lead', v_pluck, b, lead[b % 4], transpose=-12, gain=0.5, bright=3000, decay=0.2, sus=0.2)
        if sec == 'V' and b % 2 == 1:
            s.sf('keys', 4, b, 14, 2, ch[-1] + 12, 70)
    build(s); impacts(s)
    return s


# 2 NEON – 80s-Synthpop, 112 BPM, f-Moll
def song_neon():
    s = Song('neon', 112, 'DDDDDDDD' 'VVVVVVVV' 'BBBU' 'DDDDDDDD' 'E')
    prog = [('F1', 'F3 Ab3 C4'), ('Db1', 'Db3 F3 Ab3'), ('Ab1', 'Ab3 C4 Eb4'), ('Eb1', 'Eb3 G3 Bb3')]
    lead = [mel('C5:0:3 Ab4:3:3 C5:6:2 Eb5:8:4 F5:12:4'), mel('F5:0:3 Eb5:3:3 Db5:6:2 C5:8:8'),
            mel('C5:0:3 Ab4:3:3 C5:6:2 Eb5:8:4 Ab5:12:4'), mel('G5:0:4 F5:4:2 Eb5:6:2 F5:8:8')]
    for b in range(s.bars):
        sec = s.at(b); root, ch = prog[b % 4]; ch = chord(ch)
        if sec == 'E':
            s.hit('kick', d_kick(), b, 0); s.hit('snare', d_snare(dec=0.3, length=0.9), b, 0); continue
        if sec in 'DV':
            for st in (0, 8, 10) if b % 2 else (0, 8): s.hit('kick', d_kick(50, 140, 0.28), b, st)
            for st in (4, 12): s.hit('snare', d_snare(185, 0.22, 0.9, 0.6), b, st)
            for st in range(0, 16, 2): s.hit('hat', d_hat(0.03), b, st, 0.6 + 0.3 * (st % 4 == 2))
        if sec in 'DVU':
            for st in range(0, 16, 2):
                s.notes('bass', v_bass, b, [(st, 1.7, midi(root) + 12)], cut=650, decay=0.1, sus=0.4, sub=0.5)
        arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[0] + 24]
        for st in range(16):
            if sec in 'DVBU': s.notes('arp', v_pluck, b, [(st, 0.9, arp[[0, 1, 2, 3, 2, 1][st % 6]])], bright=4500 if sec != 'B' else 1600, decay=0.09)
        for n in ch:
            if sec in 'DVBU': s.notes('pad', v_pad, b, [(0, 16, n + 12)], cut=2600 if sec == 'D' else 1500)
        if sec == 'D': s.notes('lead', v_lead, b, lead[b % 4], cut=5000)
        if sec == 'B' and b % 2 == 1: s.notes('lead', v_lead, b, lead[(b + 2) % 4][:3], gain=0.7, cut=2500)
    build(s); impacts(s)
    return s


# 3 GOLD – Amapiano, 113 BPM, d-Moll (jazzige 9er-Akkorde, Log-Drum)
def song_gold():
    s = Song('gold', 113, 'DDDDDDDD' 'VVVVVVVV' 'BBBB' 'DDDDDDDD' 'E', swing=0.12)
    prog = [('D2', 'F3 A3 C4 E4'), ('G1', 'Bb3 D4 F4 A4'), ('Bb1', 'A3 D4 F4 C5'), ('A1', 'G3 C#4 E4 A4')]
    logs = [(2, 0), (5, 0), (8, 7), (10, 12), (13, 0), (14, 10)]
    lick = [mel('A5:0:2 F5:2:1 E5:3:2 D5:6:2 C5:8:2 D5:10:4'), mel('F5:0:2 D5:2:1 C5:3:2 Bb4:6:2 A4:8:6'),
            mel('A5:0:2 F5:2:1 E5:3:2 D5:6:2 F5:8:2 A5:10:4'), mel('G5:0:3 E5:3:3 C#5:6:2 E5:8:8')]
    for b in range(s.bars):
        sec = s.at(b); root, ch = prog[b % 4]; ch = chord(ch)
        if sec == 'E':
            s.hit('kick', d_kick(52, 120, 0.35, 0.1, 1.5), b, 0); s.hit('log', d_log(hz(root), 0.8), b, 0); continue
        if sec in 'DV':
            for st in (0, 4, 8, 12): s.hit('kick', d_kick(52, 120, 0.3, 0.1, 1.5), b, st, 0.85)
            for st in (4, 12): s.hit('clap', d_clap(0.08, 1200, 4000), b, st, 0.7)
        if sec in 'DVB':
            for st in range(16): s.hit('shaker', d_shaker(), b, st, 0.35 + 0.5 * (st % 4 == 2), 0.2)
            for st, p in ((3, 0.4), (6, -0.4), (10, 0.3), (15, -0.2)): s.hit('rim', d_rim(1500 + 200 * (st % 3)), b, st, 0.8, p)
            for st in (7, 15): s.hit('perc', d_tom(330 if st == 7 else 260), b, st, 0.6, 0.35)
        if sec in 'DV':
            for st, iv in logs: s.put('log', d_log(hz(midi(root) + 12 + iv), 0.38), s.pos(b, st), 1.0)
        for st in (0, 3, 10):
            if sec in 'DVB':
                for n in ch: s.sf('piano', 0, b, st, 2 if st < 10 else 5, n, 70 + 12 * (st == 0))
        if sec in 'BV':
            for n in ch: s.notes('pad', v_pad, b, [(0, 16, n)], cut=1300, a=0.4)
        if sec == 'D':
            for st, ln, n in lick[b % 4]: s.sf('keys', 0, b, st, ln, n, 92)
            for st, ln, n in lick[b % 4]: s.notes('bell', v_bell, b, [(st, ln, midi(n) + 12)], gain=0.5)
        if sec == 'B' and b % 2 == 0:
            for st, ln, n in lick[b % 4][:4]: s.sf('keys', 0, b, st, ln, n, 80)
    impacts(s)
    return s


# 4 VIBE – Afrobeats, 104 BPM, G-Dur
def song_vibe():
    s = Song('vibe', 104, 'DDDDDDDD' 'VVVVVVVV' 'BBUU' 'DDDDDDDD' 'E', swing=0.18)
    prog = [('E1', 'E3 G3 B3 D4'), ('C2', 'C3 E3 G3 B3'), ('G1', 'G3 B3 D4'), ('D2', 'D3 F#3 A3 E4')]
    lead = [mel('B5:0:2 D6:2:1 B5:3:3 G5:6:2 E5:8:2 G5:10:1 A5:11:3 G5:14:2'), mel('G5:0:2 E5:2:1 G5:3:3 B5:6:2 A5:8:4 G5:12:4'),
            mel('B5:0:2 D6:2:1 B5:3:3 A5:6:2 G5:8:2 A5:10:1 B5:11:3 D6:14:2'), mel('A5:0:4 F#5:4:2 E5:6:2 D5:8:8')]
    gtr = [0, 2, 1, 3, 2, 1, 0, 2]
    for b in range(s.bars):
        sec = s.at(b); root, ch = prog[b % 4]; ch = chord(ch)
        if sec == 'E':
            s.hit('kick', d_kick(), b, 0); s.notes('808', v_808, b, [(0, 8, 'E1')]); continue
        if sec in 'DV':
            for st in (0, 6, 10): s.hit('kick', d_kick(50, 150, 0.28), b, st)
            for st in (4, 12): s.hit('clap', d_snap(), b, st, 0.9)
            for st in (3, 7, 11, 14): s.hit('rim', d_rim(), b, st, 0.7, 0.3)
            for st, f in ((2, 240), (9, 200), (13, 180)): s.hit('perc', d_tom(f), b, st, 0.7, -0.35)
        if sec in 'DVBU':
            for st in range(16): s.hit('shaker', d_shaker(), b, st, 0.3 + 0.45 * (st % 2 == 0), 0.2)
        if sec in 'DVU':
            for st, ln, iv in ((0, 5, 0), (6, 3, 7), (10, 4, 12), (14, 2, 10)):
                s.notes('808', v_808, b, [(st, ln, midi(root) + iv)], glide_from=None)
        if sec in 'DVB':
            for i, st in enumerate((0, 2, 3, 5, 7, 8, 10, 11, 13, 15)):
                s.sf('guitar', 27, b, st, 1, ch[gtr[i % 8] % len(ch)] + 12, 70 + 18 * (st % 4 == 0))
        if sec in 'BV':
            for n in ch: s.sf('strings', 49, b, 0, 16, n + 12, 60)
        if sec == 'D':
            for st, ln, n in lead[b % 4]: s.sf('lead', 108, b, st, ln, n, 100)
            for st, ln, n in lead[b % 4]: s.sf('keys', 12, b, st, ln, midi(n) - 12, 75)
        if sec in 'BU' and b % 2 == 0:
            for st, ln, n in lead[b % 4]: s.sf('lead', 108, b, st, ln, n, 80)
    build(s); impacts(s)
    return s


# 5 GLITZER – UK Garage (2-Step), 132 BPM, f-Moll
def song_glitzer():
    s = Song('glitzer', 132, 'DDDDDDDD' 'VVVVVVVV' 'BBUU' 'DDDDDDDD' 'E', swing=0.22)
    prog = [('F1', 'Ab3 C4 Eb4 G4'), ('Db2', 'Ab3 C4 F4'), ('Eb2', 'G3 Bb3 Eb4 F4'), ('C2', 'G3 Bb3 Eb4')]
    vox = [mel('F5:2:1 Ab5:3:1 C6:6:2 Ab5:10:1 G5:11:1 F5:14:2'), mel('F5:2:1 Ab5:3:1 C6:6:2 Db6:10:2 C6:13:3'),
           mel('G5:2:1 Bb5:3:1 Eb6:6:2 Bb5:10:1 Ab5:11:1 G5:14:2'), mel('G5:2:1 F5:3:1 Eb5:6:4 C5:12:4')]
    for b in range(s.bars):
        sec = s.at(b); root, ch = prog[b % 4]; ch = chord(ch)
        if sec == 'E':
            s.hit('kick', d_kick(), b, 0); s.notes('bass', v_bass, b, [(0, 8, 'F1')], wave='sine', cut=300); continue
        if sec in 'DV':
            for st in (0, 10) if b % 2 == 0 else (0, 7, 10): s.hit('kick', d_kick(50, 160, 0.26), b, st)
            for st in (4, 12): s.hit('clap', d_clap(0.1), b, st); s.hit('snare', d_snare(210, 0.08, 0.5, 0.3), b, st, 0.5)
            for st in (2, 6, 10, 14): s.hit('ohat', d_hat(0.06), b, st, 0.8)
            for st in range(1, 16, 2): s.hit('hat', d_hat(0.02), b, st, 0.45, 0.4)
            for st in (3, 11): s.hit('rim', d_rim(), b, st, 0.5, -0.3)
        if sec in 'DVU':
            for st, ln, iv in ((0, 3, 0), (3, 2, 12), (6, 2, 0), (10, 4, 0), (14, 2, 12)):
                s.notes('bass', v_bass, b, [(st, ln, midi(root) + iv)], wave='square', cut=380, decay=0.2, sus=0.7, sub=0.9, fenv=500)
        if sec in 'DVB':
            for st in (0, 3, 6) if sec != 'B' else (0,):
                for n in ch: s.sf('stab', 16, b, st, 1.5 if sec != 'B' else 14, n + 12, 85)
        if sec in 'D':
            for st, ln, n in vox[b % 4]: s.sf('vox', 53, b, st, ln, n, 105)
            for st, ln, n in vox[b % 4]: s.notes('lead', v_pluck, b, [(st, ln, n)], gain=0.45, bright=3500)
        if sec in 'BU':
            for st, ln, n in vox[b % 4]: s.sf('vox', 53, b, st, ln, n, 85)
            for n in ch: s.notes('pad', v_pad, b, [(0, 16, n + 12)], cut=1600)
    build(s); impacts(s)
    return s


# 6 FUNKELN – Future Bass, 150 BPM (Halftime), D-Dur, Glitzer-Glocken
def song_funkeln():
    s = Song('funkeln', 150, 'DDDDDDDD' 'VVVVVVVV' 'BBBBUUUU' 'DDDDDDDD' 'E')
    prog = [('B1', 'B3 D4 F#4 A4'), ('G1', 'G3 B3 D4 F#4'), ('D2', 'D4 F#4 A4 E5'), ('A1', 'A3 C#4 E4 B4')]
    hook = [mel('F#5:0:2 A5:2:2 B5:4:3 A5:7:1 F#5:8:2 E5:10:2 D5:12:4'), mel('D5:0:2 E5:2:2 F#5:4:3 E5:7:1 D5:8:2 B4:10:2 A4:12:4'),
            mel('F#5:0:2 A5:2:2 D6:4:3 C#6:7:1 A5:8:2 F#5:10:2 E5:12:4'), mel('E5:0:2 F#5:2:2 E5:4:2 C#5:6:2 A4:8:8')]
    stabs = [(0, 3), (3, 3), (6, 2), (8, 2), (10, 3), (13, 3)]
    for b in range(s.bars):
        sec = s.at(b); root, ch = prog[b % 4]; ch = chord(ch)
        if sec == 'E':
            s.hit('kick', d_kick(), b, 0); s.notes('808', v_808, b, [(0, 12, 'B0')]); continue
        if sec in 'DV':
            for st in (0, 10) if b % 2 else (0, 6, 10): s.hit('kick', d_kick(48, 170, 0.32), b, st)
            s.hit('snare', d_snare(200, 0.18, 0.9, 0.5), b, 8); s.hit('clap', d_clap(0.14), b, 8)
            for st in range(0, 16, 2): s.hit('hat', d_hat(0.025), b, st, 0.6)
            if b % 2 == 1:
                for k in range(6): s.hit('hat', d_hat(0.015), b, 13 + k * 0.5, 0.35 + 0.08 * k)
        if sec == 'D':
            for st, ln in stabs:
                for n in ch: s.put('chords', v_saws(hz(n), s.dur(ln), cut=5000, a=0.004, r=0.08, bright_env=0.15), s.pos(b, st), 0.5)
            s.notes('808', v_808, b, [(0, 6, midi(root) + 12), (8, 6, midi(root) + 12)], glide_from=None)
            for st, ln, n in hook[b % 4]: s.sf('vox', 54, b, st, ln, n, 110)
            s.notes('lead', v_pluck, b, hook[b % 4], gain=0.7, bright=7000, decay=0.25, sus=0.2)
            for st in range(0, 16, 2): s.notes('bell', v_bell, b, [(st, 1, [ch[0], ch[2], ch[1], ch[3]][(st // 2) % 4] + 24)], gain=0.5)
        if sec in 'VBU':
            for n in ch: s.put('pad', v_saws(hz(n), s.dur(16), cut=1400 if sec != 'U' else 1400 + 2600 * (b % 4) / 3, a=0.3, r=0.5), s.pos(b, 0), 0.5)
        if sec == 'V':
            s.notes('808', v_808, b, [(0, 14, midi(root) + 12)])
            for st in range(0, 16, 4): s.notes('bell', v_bell, b, [(st, 2, ch[(st // 4) % 4] + 24)], gain=0.5)
        if sec in 'BU':
            for st, ln, n in hook[b % 4]: s.sf('vox', 54, b, st, ln, n, 85)
    build(s); impacts(s)
    return s


# 7 FUEGO – Reggaeton / Latin-Pop, 96 BPM, a-Moll
def song_fuego():
    s = Song('fuego', 96, 'DDDDDDDD' 'VVVVVVVV' 'BBUU' 'DDDDDDDD' 'E')
    prog = [('A1', 'A3 C4 E4'), ('F1', 'F3 A3 C4'), ('C2', 'G3 C4 E4'), ('G1', 'G3 B3 D4')]
    lead = [mel('E5:0:3 C5:3:3 A4:6:2 B4:8:2 C5:10:2 D5:12:2 E5:14:2'), mel('F5:0:3 E5:3:3 C5:6:2 A4:8:8'),
            mel('E5:0:3 G5:3:3 E5:6:2 D5:8:2 C5:10:2 D5:12:2 E5:14:2'), mel('D5:0:3 B4:3:3 G4:6:2 A4:8:8')]
    for b in range(s.bars):
        sec = s.at(b); root, ch = prog[b % 4]; ch = chord(ch)
        if sec == 'E':
            s.hit('kick', d_kick(), b, 0); s.notes('808', v_808, b, [(0, 8, 'A1')]); continue
        if sec in 'DV':
            for st in (0, 4, 8, 12): s.hit('kick', d_kick(48, 150, 0.3), b, st)
            for st in (3, 6, 11, 14): s.hit('snare', d_snare(220, 0.07, 0.7, 0.25), b, st, 0.85)
            for st in range(0, 16, 2): s.hit('hat', d_hat(0.03), b, st, 0.55)
            for st in (7, 15): s.hit('perc', d_tom(420, 0.08), b, st, 0.5, 0.4)
        if sec in 'DVBU':
            for st in range(16): s.hit('shaker', d_shaker(), b, st, 0.25 + 0.3 * (st % 4 == 2), -0.2)
        if sec in 'DVU':
            for st, ln, iv in ((0, 3, 0), (6, 2, 0), (8, 3, 12), (14, 2, 7)):
                s.notes('808', v_808, b, [(st, ln, midi(root) + 12 + iv)])
        if sec in 'DVB':
            arp = ch + [ch[0] + 12]
            for st in range(0, 16, 2): s.sf('guitar', 24, b, st, 2.5, arp[[0, 1, 2, 3, 2, 1, 2, 3][st // 2]] + 12, 78 + 15 * (st % 8 == 0))
        if sec in 'BV':
            for n in ch: s.notes('pad', v_pad, b, [(0, 16, n + 12)], cut=1500)
        if sec == 'D':
            s.notes('lead', v_pluck, b, lead[b % 4], bright=5500, decay=0.2, sus=0.25, wave='square')
            for st, ln, n in lead[b % 4]: s.sf('keys', 11, b, st, ln, n, 70)
        if sec in 'BU' and b % 2 == 1:
            s.notes('lead', v_pluck, b, lead[b % 4], gain=0.6, bright=2200)
    build(s); impacts(s)
    return s


# 8 GROOVE – Tech House, 125 BPM, g-Moll
def song_groove():
    s = Song('groove', 125, 'DDDDDDDD' 'VVVVVVVV' 'BBUU' 'DDDDDDDD' 'E', swing=0.1)
    hook = mel('Bb5:0:1 G5:2:1 D6:3:2 C6:6:1 Bb5:7:1 G5:10:2 F5:12:1 G5:14:2')
    for b in range(s.bars):
        sec = s.at(b); root = 'G1' if b % 4 != 3 else 'Eb2'
        if sec == 'E':
            s.hit('kick', d_kick(), b, 0); continue
        if sec in 'DV':
            for st in (0, 4, 8, 12): s.hit('kick', d_kick(46, 155, 0.3, 0.5, 2.6), b, st)
            for st in (4, 12): s.hit('clap', d_clap(0.1), b, st)
            for st in (2, 6, 10, 14): s.hit('ohat', d_hat(0.09), b, st, 0.9)
            for st in range(16): s.hit('hat', d_hat(0.018), b, st, 0.25 + 0.3 * (st % 4 == 1), 0.3)
            for st in (3, 7, 11, 13): s.hit('rim', d_rim(1300), b, st, 0.6, 0.3 * (1 if st % 2 else -1))
        if sec in 'DVBU':
            for st in range(16): s.hit('shaker', d_shaker(), b, st, 0.3 + 0.3 * (st % 2 == 0), 0.2)
        if sec in 'DVU':
            for st, iv in ((2, 0), (3, 12), (6, 0), (7, 12), (10, 0), (11, 10), (14, 0), (15, 12)):
                s.notes('bass', v_bass, b, [(st, 0.9, midi(root) + 12 + iv)], cut=500, decay=0.08, sus=0.2, sub=0.6, fenv=2200)
        if sec in 'DV' and b % 2 == 1:
            for n in chord('G4 Bb4 D5 F5') if b % 4 != 3 else chord('G4 Bb4 Eb5'): s.sf('stab', 4, b, 14, 1, n, 90)
            s.sf('vox', 52, b, 6, 0.8, 'D5', 100)
        if sec == 'D' and b >= 16:
            s.notes('lead', v_pluck, b, hook, bright=5000, decay=0.12, wave='square')
        if sec == 'D' and b < 8 and b % 2 == 0:
            s.notes('lead', v_pluck, b, hook[:4], bright=4500, decay=0.12, wave='square')
        if sec in 'BU':
            for n in chord('G3 Bb3 D4 F4'): s.notes('pad', v_pad, b, [(0, 16, n)], cut=900 + 400 * (b % 4))
            s.notes('lead', v_pluck, b, hook, gain=0.5, bright=1800)
    build(s); impacts(s)
    return s


SONGS = {'disco': (song_disco, ['bass', 'strings', 'pad', 'guitar'], 0.55),
         'neon': (song_neon, ['bass', 'pad', 'arp'], 0.5),
         'gold': (song_gold, ['log', 'pad', 'piano'], 0.35),
         'vibe': (song_vibe, ['808', 'strings', 'guitar'], 0.35),
         'glitzer': (song_glitzer, ['bass', 'stab', 'pad'], 0.45),
         'funkeln': (song_funkeln, ['chords', '808', 'pad', 'bell'], 0.7),
         'fuego': (song_fuego, ['808', 'pad', 'guitar'], 0.4),
         'groove': (song_groove, ['bass', 'pad', 'stab'], 0.55)}

EXTRA = {'funkeln': {'chords': 2, 'vox': 1}, 'gold': {'log': 1, 'piano': 1}, 'disco': {'lead': 1}, 'vibe': {'lead': 1}}


def make(name, outdir):
    fn, duck, depth = SONGS[name]
    s = fn()
    with tempfile.TemporaryDirectory() as tmp:
        s.render_sf(tmp)
        for b in duck: s.duck(b, depth)
        standard_fx(s, 0.22)
        if name == 'neon': s.fx('arp', Pedalboard([Chorus(rate_hz=0.8, depth=0.25, mix=0.4)]))
        if name == 'funkeln': s.fx('chords', Pedalboard([Reverb(room_size=0.6, wet_level=0.15, dry_level=0.95, width=1)]))
        master(s, os.path.join(outdir, name + '.m4a'), tmp, extra=EXTRA.get(name))
    print(name, 'ok', flush=True)


if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for n in (sys.argv[2:] or list(SONGS)): make(n, out)
