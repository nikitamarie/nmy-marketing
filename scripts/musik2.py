"""NMY-Musikbibliothek v2: zehn klar unterschiedliche Titel (eigene Kompositionen, lizenzfrei).

Jeder Titel hat ein eigenes Genre, Tempo, eigene Tonart und eigene Instrumente.
Gespielt mit echten Instrumentenklängen aus dem FluidR3-GM-Soundfont (MIT-Lizenz, frei nutzbar),
gemischt und lautheitsnormalisiert mit ffmpeg. Wichtig für Reels: Der Groove startet sofort
(max. 1 Takt Intro), weil die meisten Reels nur 5–15 Sekunden lang sind.

Aufruf: python3 scripts/musik2.py <ausgabeordner> [titel ...]
Voraussetzung: apt-get install fluidsynth fluid-soundfont-gm · pip install mido
"""
import os
import random
import subprocess
import sys

import mido

SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
TPB = 480
NOTES = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}
QUAL = {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'maj7': [0, 4, 7, 11], 'm7': [0, 3, 7, 10], 'm9': [0, 3, 7, 10, 14],
        'maj9': [0, 4, 7, 11, 14], 'add9': [0, 4, 7, 14], 'sus2': [0, 2, 7], 'sus4': [0, 5, 7], '6': [0, 4, 7, 9], 'm6': [0, 3, 7, 9], '9': [0, 4, 7, 10, 14]}
MAJOR, MINOR = [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10]
# GM-Schlagzeug
KICK, RIM, SNARE, CLAP, HATC, HATP, HATO, CRASH, RIDE, TAMB, SHAKER, CONGA_H, CONGA_L, TIMB_H = 36, 37, 38, 39, 42, 44, 46, 49, 51, 54, 70, 62, 64, 65


def chord(sym):
    root = sym[:2] if len(sym) > 1 and sym[1] in '#b' else sym[:1]
    return NOTES[root], QUAL[sym[len(root):]]


class Song:
    def __init__(self, bpm, seed):
        self.bpm, self.ev, self.prog, self.mix = bpm, [], {}, {}
        self.rng = random.Random(seed)

    def inst(self, ch, program, vol=100, pan=64, rev=40, cho=0):
        self.prog[ch] = program
        self.mix[ch] = (vol, pan, rev, cho)

    def note(self, ch, beat, dur, pitch, vel, human=True):
        if human:
            beat += self.rng.uniform(-0.012, 0.012)
            vel += self.rng.randint(-6, 6)
        self.ev.append((max(0.0, beat), max(0.05, dur), int(pitch), max(1, min(127, int(vel))), ch))

    def save(self, path):
        mid = mido.MidiFile(type=1, ticks_per_beat=TPB)
        meta = mido.MidiTrack()
        meta.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(self.bpm)))
        mid.tracks.append(meta)
        for ch in sorted(set(self.mix) | {e[4] for e in self.ev}):
            tr = mido.MidiTrack()
            vol, pan, rev, cho = self.mix.get(ch, (92, 64, 30, 0))
            if ch != 9:
                tr.append(mido.Message('program_change', channel=ch, program=self.prog.get(ch, 0), time=0))
            for cc, v in ((7, vol), (10, pan), (91, rev), (93, cho)):
                tr.append(mido.Message('control_change', channel=ch, control=cc, value=v, time=0))
            msgs = []
            for b, d, p, v, c in self.ev:
                if c != ch:
                    continue
                msgs.append((round(b * TPB), 1, p, v))
                msgs.append((round((b + d) * TPB), 0, p, 0))
            msgs.sort(key=lambda m: (m[0], m[1]))
            t = 0
            for tick, on, p, v in msgs:
                tr.append(mido.Message('note_on' if on else 'note_off', channel=ch, note=p, velocity=v if on else 0, time=tick - t))
                t = tick
            mid.tracks.append(tr)
        mid.save(path)


def voicing(sym, prev=None, center=60, extra=True):
    root, iv = chord(sym)
    tones = iv if extra else iv[:4]
    best = None
    for base in range(center - 14, center + 2):
        if (base - root) % 12:
            continue
        v = sorted(base + i for i in tones)
        for inv in range(len(v)):
            w = sorted(v[inv:] + [x + 12 for x in v[:inv]])
            if w[0] < center - 9 or w[-1] > center + 16:
                continue
            cost = sum(abs(a - b) for a, b in zip(w, prev)) if prev and len(prev) == len(w) else abs(sum(w) / len(w) - center)
            if best is None or cost < best[0]:
                best = (cost, w)
    return best[1] if best else [center + i for i in tones]


def bass_note(sym, low=36):
    root, _ = chord(sym)
    n = low + (root - low) % 12
    return n


def scale_notes(key, mode, lo, hi):
    k = NOTES[key]
    sc = MAJOR if mode == 'major' else MINOR
    return [n for n in range(lo, hi + 1) if (n - k) % 12 in sc]


def melody(s, ch, start_bar, bars, prog, key, mode, rhythm, vel=90, lo=67, hi=84, seed_shift=0, legato=0.9):
    """Melodie: betonte Zählzeiten auf Akkordtöne, sonst schrittweise in der Tonleiter; Motiv wiederholt sich alle 2 Takte."""
    rng = random.Random(seed_shift + 7)
    scale = scale_notes(key, mode, lo, hi)
    cur = scale[len(scale) // 2]
    motif = None
    for b in range(bars):
        sym = prog[(start_bar + b) % len(prog)]
        root, iv = chord(sym)
        ctones = [n for n in scale + [x for x in range(lo, hi + 1)] if (n - root) % 12 in [i % 12 for i in iv]]
        line = []
        if b % 2 == 1 and motif and rng.random() < 0.7:  # Antwort-Takt: Motiv variiert wiederholen
            for pos, d, step in motif:
                cur = min(scale, key=lambda n: abs(n - (cur + step)))
                line.append((pos, d, cur))
        else:
            motif = []
            for pos, d in rhythm:
                strong = abs(pos - round(pos)) < 1e-6 and int(round(pos)) % 2 == 0
                if strong:
                    nxt = min(ctones, key=lambda n: abs(n - cur) + rng.random() * 3)
                else:
                    idx = min(range(len(scale)), key=lambda i: abs(scale[i] - cur))
                    idx = max(0, min(len(scale) - 1, idx + rng.choice([-2, -1, -1, 1, 1, 2])))
                    nxt = scale[idx]
                motif.append((pos, d, nxt - cur))
                cur = nxt
                line.append((pos, d, cur))
        for pos, d, p in line:
            s.note(ch, (start_bar + b) * 4 + pos, d * legato, p, vel + (8 if pos == 0 else 0))


def drums(s, bar, pat, vel=None, swing=0.0):
    """pat: {Instrument: '16 Zeichen'}, x = normal, X = Akzent, g = leise (Ghost)."""
    for inst, line in pat.items():
        for i, c in enumerate(line):
            if c == '.':
                continue
            pos = i * 0.25 + (swing if i % 2 == 1 else 0)
            v = {'x': 88, 'X': 112, 'g': 50}[c]
            if vel:
                v = int(v * vel)
            s.note(9, bar * 4 + pos, 0.2, inst, v)


def bars_for(bpm, seconds=62):
    return max(8, round(seconds / (4 * 60 / bpm)))


# ---------------------------------------------------------------- Titel

def ruhe(seed):  # Solo-Klavier mit leisen Streichern – ruhig, vertrauensvoll
    s = Song(68, seed); s.inst(0, 0, 112, 64, 50); s.inst(1, 49, 62, 64, 70)
    prog = ['Ebmaj7', 'Cm7', 'Abmaj7', 'Bbsus4', 'Ebmaj7', 'Gm7', 'Abmaj9', 'Bb']
    n = bars_for(68)
    prev = None
    for b in range(n):
        sym = prog[b % len(prog)]
        v = voicing(sym, prev, 58); prev = v
        bn = bass_note(sym, 36)
        s.note(0, b * 4, 3.9, bn, 70)
        for k, p in enumerate([v[0], v[1], v[2], v[-1], v[2], v[1]]):  # gebrochener Akkord in Achteln
            s.note(0, b * 4 + 1 + k * 0.5, 1.2, p, 52)
        if b >= 1:
            for p in v[:3]:
                s.note(1, b * 4, 4, p - 12, 45, human=False)
    melody(s, 0, 2, n - 3, prog[2:] + prog[:2], 'Eb', 'major', [(0, 1.5), (1.5, 0.5), (2, 2)], vel=78, lo=70, hi=86, seed_shift=seed)
    return s


def seide(seed):  # Lo-fi Chillhop – weich, warm, entspannt
    s = Song(82, seed); s.inst(0, 4, 100, 56, 45, 30); s.inst(1, 33, 105, 64, 10); s.inst(2, 11, 70, 80, 55)
    prog = ['Fm9', 'Bbm9', 'Eb9', 'Abmaj7']
    n = bars_for(82)
    prev = None
    for b in range(n):
        sym = prog[b % 4]
        v = voicing(sym, prev, 60); prev = v
        for pos, d in ((0, 1.4), (1.75, 0.6), (2.5, 1.3)):
            for p in v:
                s.note(0, b * 4 + pos, d, p, 62)
        bn = bass_note(sym, 36)
        for pos, d, o in ((0, 0.9, 0), (1.5, 0.4, 0), (2.5, 0.7, 7), (3.5, 0.4, 12)):
            s.note(1, b * 4 + pos, d, bn + o, 90)
        if b >= 1:
            drums(s, b, {KICK: 'x.....x..x......', SNARE: '....x.......x...', HATC: 'x.x.x.x.x.xgx.x.', RIM: '..........g.....'}, vel=0.8, swing=0.06)
    melody(s, 2, 2, n - 2, prog, 'F', 'minor', [(0.5, 0.5), (1, 0.5), (2.5, 1), (3.5, 0.5)], vel=72, lo=72, hi=88, seed_shift=seed)
    return s


def morgenlicht(seed):  # Akustik-Pop – hell, frisch, gute Laune
    s = Song(100, seed); s.inst(0, 25, 100, 44, 35); s.inst(1, 33, 100, 64, 10); s.inst(2, 0, 90, 84, 40); s.inst(9, 0, 90, 64, 25)
    prog = ['G', 'D', 'Em7', 'Cadd9']
    n = bars_for(100)
    for b in range(n):
        sym = prog[b % 4]
        v = voicing(sym, None, 57)
        for pos, down in ((0, 1), (1, 1), (1.5, 0), (2.5, 0), (3, 1), (3.5, 0)):  # Strumming-Muster
            for k, p in enumerate(v if down else reversed(v)):
                s.note(0, b * 4 + pos + k * 0.012, 0.45, p, 78 if down else 60, human=False)
        bn = bass_note(sym, 40)
        for pos in (0, 1.5, 2, 3.5):
            s.note(1, b * 4 + pos, 0.45, bn, 92)
        if b >= 1:
            drums(s, b, {KICK: 'x.......x.x.....', CLAP: '....x.......x...', SHAKER: 'xxxxxxxxxxxxxxxx', TAMB: '........x.......'}, vel=0.75)
    melody(s, 2, 1, n - 1, prog[1:] + prog[:1], 'G', 'major', [(0, 0.5), (0.5, 0.5), (1, 1), (2.5, 0.5), (3, 1)], vel=82, lo=67, hi=83, seed_shift=seed)
    return s


def glow(seed):  # Soft House – strahlend, modern, für Ergebnisse
    s = Song(120, seed); s.inst(0, 89, 80, 64, 60, 40); s.inst(1, 38, 100, 64, 5); s.inst(2, 5, 92, 70, 50, 20); s.inst(3, 98, 60, 40, 70)
    prog = ['Am7', 'Fmaj7', 'Cmaj7', 'G6']
    n = bars_for(120)
    prev = None
    for b in range(n):
        sym = prog[b % 4]
        v = voicing(sym, prev, 62); prev = v
        for p in v:
            s.note(0, b * 4, 4, p, 58, human=False)
        for pos in (0.5, 1.5, 2.5, 3.25):  # Offbeat-Stabs
            for p in v[:3]:
                s.note(2, b * 4 + pos, 0.3, p + 12, 70)
        bn = bass_note(sym, 33)
        for pos in (0.5, 1.5, 2.5, 3.5):
            s.note(1, b * 4 + pos, 0.35, bn, 95)
        if b >= 1:
            drums(s, b, {KICK: 'x...x...x...x...', CLAP: '....x.......x...', HATO: '..x...x...x...x.', HATC: 'g.g.g.g.g.g.g.gg'}, vel=0.72)
        if b % 8 == 0 and b:
            s.note(9, b * 4, 1, CRASH, 70)
    melody(s, 3, 4, n - 4, prog, 'A', 'minor', [(0, 0.75), (0.75, 0.75), (1.5, 1), (3, 0.5)], vel=70, lo=69, hi=88, seed_shift=seed)
    return s


def samt(seed):  # R&B Slow Jam – samtig, sinnlich, elegant
    s = Song(70, seed); s.inst(0, 5, 100, 50, 50, 50); s.inst(1, 39, 105, 64, 5); s.inst(2, 52, 55, 80, 80)
    prog = ['Ebm9', 'Abm9', 'Dbmaj9', 'Bmaj7']
    n = bars_for(70)
    prev = None
    for b in range(n):
        sym = prog[b % 4]
        v = voicing(sym, prev, 60); prev = v
        for k, p in enumerate(v):  # leicht gerollte Akkorde
            s.note(0, b * 4 + k * 0.04, 2.8, p, 66)
            s.note(0, b * 4 + 3 + k * 0.03, 0.9, p, 50)
        if b % 2 == 1:
            for p in v[1:4]:
                s.note(2, b * 4, 4, p + 12, 40, human=False)
        bn = bass_note(sym, 31)
        s.note(1, b * 4, 1.6, bn, 100); s.note(1, b * 4 + 2.75, 0.5, bn + 12, 80); s.note(1, b * 4 + 3.25, 0.6, bn + 7, 85)
        if b >= 1:
            drums(s, b, {KICK: 'x......x..x.....', RIM: '....X.......X...', HATC: 'x.xxx.x.x.xxx.xx'}, vel=0.7, swing=0.04)
    return s


def atelier(seed):  # Pizzicato & Marimba – verspielt, leicht, für Tipps & Wissen
    s = Song(112, seed); s.inst(0, 45, 100, 50, 40); s.inst(1, 12, 105, 78, 35); s.inst(2, 45, 95, 64, 30)
    prog = ['C', 'Am', 'F', 'G', 'C', 'Em', 'Dm7', 'G']
    n = bars_for(112)
    for b in range(n):
        sym = prog[b % 8]
        v = voicing(sym, None, 60)
        for pos in (0.5, 1.5, 2.5, 3.5):
            for p in v[:3]:
                s.note(0, b * 4 + pos, 0.25, p, 72)
        bn = bass_note(sym, 36)
        s.note(2, b * 4, 0.4, bn, 95); s.note(2, b * 4 + 2, 0.4, bn + 7, 85)
        if b >= 1:
            drums(s, b, {SHAKER: 'x.x.x.x.x.x.x.x.', TAMB: '....x.......x...', CONGA_L: 'x.......x..x....'}, vel=0.6)
    melody(s, 1, 1, n - 1, prog[1:] + prog[:1], 'C', 'major', [(0, 0.25), (0.5, 0.25), (1, 0.5), (2, 0.25), (2.5, 0.25), (3, 0.5)], vel=88, lo=72, hi=91, seed_shift=seed, legato=0.6)
    return s


def kino(seed):  # Cinematic – große Streicher, Pauken, steigert sich: für Vorher/Nachher
    s = Song(84, seed); s.inst(0, 48, 105, 64, 80); s.inst(1, 0, 90, 64, 60); s.inst(2, 47, 100, 64, 70); s.inst(3, 42, 95, 64, 60)
    prog = ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bbmaj7', 'Gm', 'A']
    n = bars_for(84)
    for b in range(n):
        sym = prog[b % 8]
        grow = min(1.0, 0.55 + b / n)
        v = voicing(sym, None, 62, extra=False)
        for p in v:
            s.note(0, b * 4, 4, p, int(70 * grow), human=False)
        s.note(3, b * 4, 4, bass_note(sym, 36), int(80 * grow), human=False)
        for k in range(8):  # Klavier-Ostinato
            s.note(1, b * 4 + k * 0.5, 0.45, v[k % len(v)] + 12, 62 + (10 if k % 4 == 0 else 0))
        if b >= 1 and b % 2 == 0:
            s.note(2, b * 4, 1.5, 43, int(90 * grow)); s.note(2, b * 4 + 3.5, 0.4, 43, 60)
    melody(s, 0, 4, n - 4, prog[4:] + prog[:4], 'D', 'minor', [(0, 2), (2, 1), (3, 1)], vel=85, lo=69, hi=86, seed_shift=seed)
    return s


def cafe(seed):  # Bossa Nova – gemütlich wie im Café, für Homestudio & Persönliches
    s = Song(132, seed); s.inst(0, 24, 105, 50, 40); s.inst(1, 32, 100, 64, 15); s.inst(2, 73, 85, 80, 50)
    prog = ['Dmaj7', 'Dmaj7', 'Em7', 'A7', 'F#m7', 'Bm7', 'Em7', 'A7']
    n = bars_for(132)
    for b in range(n):
        sym = prog[b % 8]
        v = voicing(sym, None, 58, extra=False)
        for pos in (0, 1.5, 2.5, 3.5) if b % 2 == 0 else (0.5, 1.5, 3):  # Bossa-Gitarre
            for p in v[1:]:
                s.note(0, b * 4 + pos, 0.5, p, 64)
        bn = bass_note(sym, 38)
        s.note(1, b * 4, 1.4, bn, 92); s.note(1, b * 4 + 1.5, 0.5, bn + 7, 80); s.note(1, b * 4 + 2, 1.4, bn + 7, 86); s.note(1, b * 4 + 3.5, 0.5, bn, 80)
        if b >= 1:
            drums(s, b, {RIM: 'x..x..x...x..x..' if b % 2 == 0 else '..x..x..x..x....', HATP: 'x.x.x.x.x.x.x.x.', SHAKER: 'gxgxgxgxgxgxgxgx'}, vel=0.6)
    melody(s, 2, 2, n - 2, prog[2:] + prog[:2], 'D', 'major', [(0, 1), (1.5, 0.5), (2, 1.5)], vel=80, lo=69, hi=86, seed_shift=seed)
    return s


def sonne(seed):  # Tropical Pop – sonnig, beschwingt, für Lashlifting & Frische
    s = Song(104, seed); s.inst(0, 12, 105, 54, 35); s.inst(1, 114, 85, 80, 45); s.inst(2, 38, 95, 64, 5); s.inst(3, 4, 70, 64, 40)
    prog = ['Bb', 'Gm7', 'Ebmaj7', 'F']
    n = bars_for(104)
    for b in range(n):
        sym = prog[b % 4]
        v = voicing(sym, None, 60, extra=False)
        for k, pos in enumerate((0, 0.75, 1.5, 2, 2.75, 3.5)):  # Marimba-Rhythmus 3-3-2
            s.note(0, b * 4 + pos, 0.3, v[k % len(v)] + 12, 82)
        for p in v:
            s.note(3, b * 4, 3.8, p, 45, human=False)
        bn = bass_note(sym, 34)
        for pos in (0, 0.75, 1.5, 2.5, 3):
            s.note(2, b * 4 + pos, 0.35, bn, 92)
        if b >= 1:
            drums(s, b, {KICK: 'x..x..x...x..x..', CLAP: '....x.......x...', SHAKER: 'xgxgxgxgxgxgxgxg', CONGA_H: '..x...x..x....x.'}, vel=0.72)
    melody(s, 1, 4, n - 4, prog, 'Bb', 'major', [(0, 0.5), (0.75, 0.5), (1.5, 1), (3, 0.5)], vel=80, lo=70, hi=89, seed_shift=seed)
    return s


def harfe(seed):  # Harfe & Flöte – sanft wie im Spa, für Hautpflege & Microneedling
    s = Song(72, seed); s.inst(0, 46, 108, 60, 70); s.inst(1, 73, 90, 70, 75); s.inst(2, 89, 60, 64, 90, 40)
    prog = ['Emaj7', 'C#m7', 'Amaj7', 'Bsus4']
    n = bars_for(72)
    for b in range(n):
        sym = prog[b % 4]
        v = voicing(sym, None, 60)
        arp = v + [v[1] + 12, v[2] + 12]
        for k in range(12):  # fließende Harfen-Triolen
            s.note(0, b * 4 + k / 3, 1.4, arp[k % len(arp)] if k < 6 else arp[(11 - k) % len(arp)], 62 + (12 if k % 3 == 0 else 0))
        for p in v[:3]:
            s.note(2, b * 4, 4, p - 12, 40, human=False)
    melody(s, 1, 2, n - 2, prog[2:] + prog[:2], 'E', 'major', [(0, 2.5), (2.5, 0.5), (3, 1)], vel=72, lo=71, hi=88, seed_shift=seed)
    return s


TRACKS = {'ruhe': ruhe, 'seide': seide, 'morgenlicht': morgenlicht, 'glow': glow, 'samt': samt,
          'atelier': atelier, 'kino': kino, 'cafe': cafe, 'sonne': sonne, 'harfe': harfe}


def render(name, out_dir):
    s = TRACKS[name](seed=sum(map(ord, name)))
    mid, wav, m4a = [os.path.join(out_dir, f'{name}.{e}') for e in ('mid', 'wav', 'm4a')]
    s.save(mid)
    subprocess.run(['fluidsynth', '-ni', '-g', '0.55', '-r', '44100', '-F', wav, SF2, mid], check=True, capture_output=True)
    af = ('atrim=0:62,highpass=f=35,acompressor=threshold=-20dB:ratio=2.5:attack=15:release=200:makeup=2,'
          'loudnorm=I=-16:TP=-1.5:LRA=9,afade=t=in:d=0.03,afade=t=out:st=59.5:d=2.5')
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', wav, '-af', af, '-ar', '44100', '-c:a', 'aac', '-b:a', '192k', m4a], check=True)
    os.remove(wav)
    return m4a


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'musik'
    os.makedirs(out, exist_ok=True)
    for name in (sys.argv[2:] or TRACKS):
        print(render(name, out))
