// Marken-Wissen NMY Cosmetics – Fakten ausschließlich von nikitamarieyigitcosmetics.com / Treatwell.
// Ansprache: immer "du". Kaum Emojis. Keine Heilversprechen, keine Garantien.

export const TREATMENTS = {
  'powder-brows': {
    label: 'Powder Brows',
    group: 'pmu',
    facts: [
      { k: 'Haltbarkeit', v: '2–5 Jahre' },
      { k: 'Nachbehandlung', v: 'nach ca. 6 Wochen' },
      { k: 'Dauer', v: '1,5–2,5 Std.' },
    ],
    factNote: 'Hauttyp, Pflege und Sonne beeinflussen die Haltbarkeit – in der Beratung erkläre ich dir, was bei dir realistisch ist.',
    hooks: [
      'Natürlich statt _gemalt._',
      'Brauen, die _morgens schon da sind._',
      'Weich, pudrig, _passend zu dir._',
      'Sehen Powder Brows künstlich aus?',
      'Morgens fertig – _ohne Stift._',
    ],
    sub: 'Weiche, pudrige Augenbrauen – passend zu deinem Gesicht.',
    healed: 'Frisch gestochen wirkt die Farbe kräftiger – nach ca. 4 Wochen zeigt sich das **abgeheilte Ergebnis**.',
    tags: ['#powderbrowshamburg', '#permanentmakeuphamburg', '#augenbrauen'],
  },
  'lip-blush': {
    label: 'Lip Blush',
    group: 'pmu',
    facts: [
      { k: 'Haltbarkeit', v: '1–3 Jahre' },
      { k: 'Nachbehandlung', v: 'nach ca. 6 Wochen' },
      { k: 'Dauer', v: 'ca. 2–2,5 Std.' },
    ],
    factNote: 'Pflege, Sonne und Stoffwechsel beeinflussen, wie lange die Farbe hält.',
    hooks: [
      'Frische Lippen – _ohne Lippenstift._',
      'Aquarell statt _Lippenstift-Look._',
      'Mehr Farbe. Klarere Kontur.',
      'Lippen, die _frisch_ wirken.',
    ],
    sub: 'Natürliche Lippenfarbe und eine harmonischere Kontur.',
    healed: 'Direkt nach der Behandlung ist die Farbe intensiver – abgeheilt wirkt sie **weich und natürlich**.',
    tags: ['#lipblushhamburg', '#permanentmakeuphamburg', '#lippenpigmentierung'],
  },
  lashlifting: {
    label: 'Lashlifting',
    group: 'lash',
    facts: [
      { k: 'Haltbarkeit', v: '4–6 Wochen' },
      { k: 'Dauer', v: '50–60 Min.' },
      { k: 'Optional', v: 'Färben' },
    ],
    factNote: 'Wie lange der Schwung hält, hängt von deinem Wimpernzyklus und der Pflege ab.',
    hooks: ['Offener Blick – _ohne Extensions._', 'Schwung für deine _Naturwimpern._', 'Wach aussehen, ganz natürlich.'],
    sub: 'Natürlicher Schwung für deine eigenen Wimpern.',
    healed: '',
    tags: ['#lashliftinghamburg', '#wimpernlifting', '#naturwimpern'],
  },
  browlifting: {
    label: 'Browlifting',
    group: 'lash',
    facts: [{ k: 'Dauer', v: '50–60 Min.' }],
    factNote: '',
    hooks: ['Gepflegte Brauen – _ganz ohne Nadel._', 'Form und Fülle für deine Brauen.'],
    sub: 'Geordnete, gepflegte Brauen.',
    healed: '',
    tags: ['#browliftinghamburg', '#augenbrauenlifting', '#augenbrauen'],
  },
  microneedling: {
    label: 'Microneedling',
    group: 'skin',
    facts: [
      { k: 'Dauer', v: 'ca. 60 Min.' },
      { k: 'Empfohlen', v: '3–4 Sitzungen' },
      { k: 'Abstand', v: 'je 4 Wochen' },
    ],
    factNote: 'Wichtig: realistische Erwartungen, saubere Hygiene und passende Nachpflege.',
    hooks: ['Für einen _frischeren_ Teint.', 'Haut, die gleichmäßiger wirkt.'],
    sub: 'Kosmetische Behandlung für ein frischeres Hautbild.',
    healed: '',
    tags: ['#microneedlinghamburg', '#gesichtsbehandlung', '#hautpflege'],
  },
};

export const LOCAL_TAGS = ['#seevetal', '#harburg', '#hamburgbeauty', '#pmuhamburg', '#landkreisharburg'];

// Wiederkehrende Elemente aus Website und Kundenstimmen
export const PROCESS = [
  { title: 'Beratung', text: 'Zielbild, Form, Farbe und Intensität – ehrlich und ohne Druck.' },
  { title: 'Vorzeichnung', text: 'Wir starten erst, wenn du sagst: „Ja, genau so.“' },
  { title: 'Behandlung & Nachpflege', text: 'In ruhiger Atmosphäre – plus klare Pflegeanleitung.' },
];

export const WHY = [
  { title: 'Natürlich statt „gemalt“', text: 'Form und Farbe passend zu deinem Gesicht.' },
  { title: 'Präzise Vorzeichnung', text: 'Wir starten erst, wenn du dich wirklich wohlfühlst.' },
  { title: 'Hohe Hygiene', text: 'Einweg-Nadelmodule, frisch geöffnet – nur für dich.' },
];

export const REVIEWS = [
  'Ich bin mehr als zufrieden mit meinen Augenbrauen. Ich wurde super beraten und habe mich sehr wohl gefühlt.',
  'Nach 4 Jahren habe ich endlich jemanden gefunden, der mein Permanent Make-up an den Augenbrauen neu sticht.',
  'Sehr gute Arbeit, faires Preis-/Leistungsverhältnis. Ich bin absolut zufrieden.',
];

// Stories ohne Kundinnen-Material (laufen automatisch, wenn kein neues Material da ist)
export const EVERGREEN_STORIES = [
  { label: 'Powder Brows', headline: 'Natürlich statt _gemalt._', body: 'Weiche, pudrige Augenbrauen –\nohne morgens nachzuzeichnen.' },
  { label: 'Mythos oder Fakt', headline: 'Powder Brows sehen künstlich aus?', body: '**Mythos.** Mit präziser Vorzeichnung und passender Farbe wirken sie weich und typgerecht.' },
  { label: 'Gut zu wissen', headline: 'Warum sind die Brauen anfangs _dunkler?_', body: 'Frisch gestochen wirkt die Farbe kräftiger.\nNach ca. 4 Wochen zeigt sich das abgeheilte Ergebnis.' },
  { label: 'Hygiene', headline: 'Nur für _dich_ geöffnet.', body: 'Einweg-Nadelmodule, Einweg-Pigmentcups,\nHandschuhe und Mundschutz – bei jeder Behandlung.' },
  { label: 'Lip Blush', headline: 'Frische Farbe. _Jeden Tag._', body: 'Lip Blush gleicht blasse Bereiche aus –\nohne Lippenstift-Look.' },
  { label: 'Kundenstimme', headline: '„Wenn, dann nur _Nikita!_“', body: 'Danke für euer Vertrauen.\nIch nehme mir Zeit für jede Beratung.' },
  { label: 'Korrektur', headline: 'Altes PMU _verblasst?_', body: 'Ich frische auch bestehendes Permanent Make-up auf – nach ehrlicher Beratung.' },
  { label: 'Ablauf', headline: 'Wir starten erst, wenn du sagst: _„Ja, genau so.“_', body: 'Beratung, Vorzeichnung, Behandlung – in Ruhe und ohne Druck.' },
  { label: 'Lashlifting', headline: 'Offener Blick – _ohne Extensions._', body: 'Natürlicher Schwung für deine Naturwimpern.\nHält ca. 4–6 Wochen.' },
  { label: 'Seevetal', headline: 'Ruhig. Sauber. _Persönlich._', body: 'Mein Studio in Seevetal – gut erreichbar aus Harburg und dem Umland.' },
  { label: 'Gut zu wissen · Powder Brows', headline: 'Wie lange halten _Powder Brows?_', body: 'Meist 2–5 Jahre.\nHauttyp, Pflege und Sonne spielen mit.' },
  { label: 'Gut zu wissen · Lip Blush', headline: 'Wie lange hält _Lip Blush?_', body: 'Meist 1–3 Jahre.\nPflege, Sonne und Stoffwechsel spielen mit.' },
  { label: 'Gut zu wissen · Lip Blush', headline: 'Warum ist die Farbe anfangs _kräftiger?_', body: 'Direkt danach wirkt sie intensiver –\nabgeheilt weich und natürlich.' },
  { label: 'Ablauf', headline: 'Wozu der _Nachtermin?_', body: 'Nach ca. 6 Wochen ist alles abgeheilt.\nDann schauen wir, ob Farbe oder Form noch angepasst werden.' },
  { label: 'Zeit für dich', headline: 'Plane dir _Zeit_ ein.', body: 'Powder Brows dauern ca. 1,5–2,5 Stunden.\nFür Beratung und Vorzeichnung nehmen wir uns Ruhe.' },
  { label: 'Gut zu wissen · Lashlifting', headline: 'Wie lange hält ein _Lashlifting?_', body: 'Ca. 4–6 Wochen – je nach Wimpernzyklus und Pflege.' },
  { label: 'Fragen?', headline: 'Frag mich _alles._', body: 'Unsicher, ob Permanent Make-up zu dir passt?\nSchreib mir per WhatsApp.' },
];
// Vertrauens-Stories (nachmittags), alle anderen = Wissen (morgens)
export const TRUST_LABELS = ['Hygiene', 'Ablauf', 'Seevetal', 'Korrektur', 'Kundenstimme', 'Zeit für dich', 'Fragen?'];
// Ergebnis-Stories (mittags) mit echten Kundinnen-Fotos – ehrliche Beschriftung je nach Foto
export const RESULT_LINES = {
  'powder-brows': ['Weich. Pudrig. _Natürlich._', 'Natürlich statt _gemalt._', 'Morgens fertig – _ohne Stift._'],
  'lip-blush': ['Frische Farbe – _ohne Lippenstift._', 'Lippen, die _frisch_ wirken.'],
  lashlifting: ['Offener Blick – _ohne Extensions._', 'Schwung für deine _Naturwimpern._'],
  browlifting: ['Gepflegte Brauen – _ganz natürlich._'],
  microneedling: ['Frische für _deine Haut._'],
};

// Feed-Karussells ohne Kundinnen-Material (Wissen / Vertrauen / Angebot)
export const EVERGREEN_CAROUSELS = [
  {
    topic: 'wissen', treatment: 'powder-brows', label: 'Powder Brows',
    slides: [
      { type: 'cover', headline: 'Sehen Powder Brows künstlich aus?' },
      { type: 'text', headline: 'Nicht, wenn Form und Farbe zu dir passen.', body: 'Ziel ist ein weicher, typgerechter Look –\n**keine blockartigen „Instagram-Brauen“.**' },
      { type: 'list', headline: 'Darauf kommt es an', items: [
        { title: 'Präzise Vorzeichnung', text: 'Wir starten erst, wenn du sagst: „Ja, genau so.“' },
        { title: 'Die passende Pigmentfarbe', text: 'Abgestimmt auf deinen Hautton und deine Haarfarbe.' },
        { title: 'Weiche Schattierung', text: 'In mehreren Durchgängen aufgebaut – statt einer harten Linie.' },
      ] },
      { type: 'facts', from: 'treatment' },
      { type: 'cta', from: 'treatment' },
    ],
  },
  {
    topic: 'wissen', treatment: 'powder-brows', label: 'Powder Brows vs. Microblading',
    slides: [
      { type: 'cover', headline: 'Powder Brows oder _Microblading?_' },
      { type: 'list', headline: 'Der Unterschied', items: [
        { title: 'Technik', text: 'Microblading arbeitet mit manuellen Schnitten, Powder Brows werden maschinell schattiert.' },
        { title: 'Look', text: 'Powder Brows wirken weich und pudrig – wie leicht geschminkt.' },
        { title: 'Haut', text: 'Gut geeignet auch bei fettiger, empfindlicher oder reifer Haut.' },
      ] },
      { type: 'text', headline: 'Welche Technik passt zu dir?', body: 'Das klären wir in der Beratung – **ehrlich und ohne Druck.**' },
      { type: 'cta', from: 'treatment' },
    ],
  },
  {
    topic: 'vertrauen', treatment: 'powder-brows', label: 'NMY Cosmetics',
    slides: [
      { type: 'cover', headline: 'Warum _NMY Cosmetics?_' },
      { type: 'list', headline: 'Was mir wichtig ist', items: 'WHY' },
      { type: 'text', headline: 'Ruhige Atmosphäre.', body: 'Kein Stress, kein Durchlaufgefühl –\nich nehme mir **Zeit für dich.**' },
      { type: 'cta', from: 'treatment' },
    ],
  },
  {
    topic: 'heilung', treatment: 'powder-brows', label: 'Nachsorge',
    slides: [
      { type: 'cover', headline: 'So heilen deine Brauen _schön._' },
      { type: 'list', headline: 'Die ersten Tage', items: [
        { title: 'Kruste nicht entfernen', text: 'Eine leichte Kruste ist normal – sie löst sich von selbst.' },
        { title: 'Keine Sonne, Sauna, Solarium', text: 'Auch starkes Schwitzen in der Heilungsphase vermeiden.' },
        { title: 'Keine aggressiven Produkte', text: 'Retinol, Säuren und Peelings rund um die Brauen pausieren.' },
      ] },
      { type: 'text', headline: 'Nach 7–10 Tagen', body: 'ist die oberflächliche Heilung abgeschlossen.\nDas **endgültige Ergebnis** zeigt sich nach ca. 4 Wochen.' },
      { type: 'cta', from: 'treatment' },
    ],
  },
  {
    topic: 'angebot', treatment: 'lip-blush', label: 'Lip Blush',
    slides: [
      { type: 'cover', headline: 'Frische Lippen – _ohne Lippenstift._' },
      { type: 'list', headline: 'Für wen ist Lip Blush?', items: [
        { title: 'Blasse Lippen', text: 'Wenn deine Lippen sehr blass wirken.' },
        { title: 'Ungleichmäßige Farbe', text: 'Blasse Bereiche werden sanft ausgeglichen.' },
        { title: 'Verwischte Kontur', text: 'Die Kontur wirkt klarer – ohne harte Kante.' },
      ] },
      { type: 'facts', from: 'treatment' },
      { type: 'cta', from: 'treatment' },
    ],
  },
];

export const CTA_TEXT = 'Wenn du dich dafür interessierst: Freie Termine findest du über den Link in meiner Bio – und Fragen beantworte ich dir gern per WhatsApp.';

// Wenige, passende Hashtags – bewusst deutsch/regional: 3 Behandlung+Hamburg + Seevetal + 1 Ort rotierend.
// Keine internationalen Sammel-Hashtags (#pmu, #ombrebrows, #pmuartist): die ziehen v. a. ausländische PMU-Konten an, die nie buchen.
const LOCAL_ROTATION = ['#meckelfeld', '#harburg', '#hamburgsued', '#landkreisharburg', '#buchholzindernordheide', '#winsenluhe', '#neuwulmstorf'];
export function hashtags(treatment) {
  const t = TREATMENTS[treatment]?.tags || ['#permanentmakeuphamburg'];
  const local = LOCAL_ROTATION[Math.floor(Math.random() * LOCAL_ROTATION.length)];
  return [...t.slice(0, 3), '#seevetal', local].join(' ');
}

// Fallback-Captions ohne KI (werden durch Gemini ersetzt, sobald ein Schlüssel hinterlegt ist)
export function fallbackCaption({ topic, treatment, hook }) {
  const t = TREATMENTS[treatment] || TREATMENTS['powder-brows'];
  const clean = (hook || t.hooks[0]).replace(/_/g, '');
  const bodies = {
    ergebnis: `${t.sub} Jede Form wird vorab gemeinsam vorgezeichnet – wir starten erst, wenn du dich wirklich wohlfühlst.`,
    wissen: `Swipe für die wichtigsten Punkte. Speichere dir den Beitrag für später.`,
    vertrauen: `Natürliche Ergebnisse, saubere Arbeit und hohe Hygienestandards – ohne Einheitslook.`,
    heilung: `So unterstützt du deine Heilung in den ersten Tagen. Speichern für später.`,
    reichweite: `Swipe dich durch – und speicher dir den Beitrag für später. Schick ihn gern einer Freundin, die sich genau das schon immer gefragt hat.`,
    vertrauen: `Ehrliche Beratung, präzise Vorzeichnung und hohe Hygiene: Wir starten erst, wenn du sagst „Ja, genau so“.`,
    buchung: `Wenn du morgens Zeit sparen und trotzdem gepflegt aussehen möchtest: Freie Termine siehst du direkt online.`,
    werte: `Natürliche Ergebnisse, saubere Arbeit und Beratung ohne Druck – das ist mein Anspruch bei jeder Behandlung.`,
    'ueber-mich': `Ich bin Nikita, zertifizierte Permanent-Make-up-Artistin in Seevetal. Mein Fokus: natürliche Ergebnisse, saubere Arbeit und Beratung ohne Druck.`,
    studio: `Willkommen in meinem Homestudio in Seevetal – ruhig, sauber und persönlich. Gut erreichbar auch aus Hamburg-Harburg und dem Umland.`,
    angebot: `${t.label} in meinem Studio in Seevetal – natürlich, präzise und mit ehrlicher Beratung. Freie Termine siehst du direkt online.`,
  };
  return `${clean}\n\n${bodies[topic] || bodies.ergebnis}\n\n${CTA_TEXT}\n\n${hashtags(treatment)}`;
}

export const CAPTION_RULES = `Du schreibst Instagram-Texte für NMY Cosmetics (Nikita, zertifizierte Permanent-Make-up-Artistin, Homestudio in Seevetal bei Hamburg-Harburg).
OBERSTES ZIEL: neue Kundinnen gewinnen – Reichweite bei Frauen aus Seevetal, Hamburg-Harburg und Umland, die Nikita noch nicht kennen, und Terminbuchungen.
Regeln:
- Immer "du"-Ansprache, warm, ruhig, hochwertig, ehrlich. Höchstens 1 Emoji, lieber keins.
- Ort immer nur als "Meckelfeld / Seevetal" bzw. "Seevetal" nennen, nie Straße oder Hausnummer.
- Positionierung: natürlich statt gemalt, präzise Vorzeichnung, hohe Hygiene, ruhige Atmosphäre, Beratung ohne Druck.
- Keine Heilversprechen, keine Garantien, keine medizinischen Begriffe, keine Schmerzangaben, keine Übertreibungen ("perfekt", "für immer"), keine erfundene Terminknappheit.
- Ergebnisse nie beschönigen; frisch gestochenes PMU ist dunkler als abgeheilt.
- KEINE Preise, Rabatte oder Euro-Beträge nennen.
- Nur diese Fakten verwenden: {FACTS}
- Regionale Reichweite: einmal natürlich einen Ort aus dem Einzugsgebiet nennen (Seevetal/Meckelfeld, Hamburg-Harburg, Landkreis Harburg, Buchholz, Winsen) – z. B. "gut erreichbar aus …". Nie Straße oder Hausnummer.
- Erste Zeile: starker Hook mit Suchbegriff (z. B. "Powder Brows in Seevetal", "Permanent Make-up Hamburg-Harburg"), damit die Instagram-Suche den Beitrag findet.
- Danach 2–3 kurze Sätze Mehrwert. Einmal zum Speichern ODER Teilen animieren (z. B. "Speicher dir das für deinen Termin" / "Schick das einer Freundin, die …").
- Kein aggressives Verkaufen: Der Text schafft Vertrauen durch echtes Wissen, Ehrlichkeit und Nähe. Erst ganz am Ende EIN sanfter, einladender Satz zur Buchung, z. B. "Wenn du dich dafür interessierst: Freie Termine findest du über den Link in meiner Bio." Kein Druck, keine Ausrufezeichen, keine Verknappung, kein "Jetzt buchen!".
- Am Ende die vorgegebenen Hashtags.
- Länge: 300–600 Zeichen ohne Hashtags.`;

// Weitere belegte Fakten (Website) für KI-Texte
export const BRAND_FACTS = 'Studio: Homestudio in Meckelfeld (Seevetal) – niemals Straße oder Hausnummer nennen, gut erreichbar aus Hamburg-Harburg, dem Landkreis Harburg (z. B. Buchholz, Winsen) und Umland. Nikita: zertifizierte PMU-Artistin, über 5 Jahre in der Beauty-Branche. Ablauf: Beratung (Zielbild, Form, Farbe, Intensität) → Brow-Mapping/Vorzeichnung, Start erst nach "Ja, genau so" → Behandlung in ruhiger Umgebung → Nachpflege-Anleitung. Hygiene: Einweg-Nadelmodule und Einweg-Pigmentcups, Handschuhe, Mundschutz, Desinfektion. Powder Brows: maschinelle Schattierung (kein Microblading/keine Schnitte), weicher pudriger Look, geeignet auch für fettige, empfindliche, reife Haut; nicht bei akuten Hautentzündungen, bestimmten Autoimmunerkrankungen, Schwangerschaft/Stillzeit (Rücksprache); Heilung: anfangs dunkler, leichte Kruste nicht entfernen, nach 7–10 Tagen oberflächlich verheilt, Endergebnis nach ca. 4 Wochen; Sonne, Sauna, Solarium, starkes Schwitzen in der Heilphase meiden; Auffrischung oft nach 12–24 Monaten. Lip Blush: Aquarell-Finish statt Lippenstift-Look, gleicht blasse Bereiche aus, Kontur optisch klarer. Auch Auffrischung bestehender PMU nach Beratung. Buchung online über Treatwell (Link in der Bio), Fragen per WhatsApp.';

// Wochenablauf: Mo Reichweite, Mi Vertrauen, Fr Buchung – mit Blickwinkeln, die Gemini ausformuliert
// Wochenablauf mit Fokus auf neue Kundinnen aus der Region
export const FUNNEL = {
  1: 'reichweite', // Mo
  2: 'vertrauen',  // Di
  3: 'reichweite', // Mi
  5: 'buchung',    // Fr
  0: 'buchung',    // So
};
export const ANGLES = {
  reichweite: [
    'Mythos oder Fakt: verbreitete Irrtümer über Permanent Make-up aufklären',
    '3 Fehler, die viele bei ihren Augenbrauen machen – und was Powder Brows anders machen',
    'Powder Brows vs. Microblading vs. Augenbrauenstift im Vergleich',
    'Wie viel Zeit sparst du morgens? (z. B. 5 Minuten Brauen schminken am Tag hochgerechnet aufs Jahr)',
    'Woran du ein gutes PMU-Studio erkennst (Checkliste)',
    'Warum frisch gestochene Brauen dunkler aussehen – und wie sie abheilen',
    'Powder Brows in Seevetal: kurzer Weg statt Fahrt nach Hamburg – was dich im Studio in Meckelfeld erwartet',
    'Für Frauen aus Seevetal, Harburg und dem Landkreis Harburg: 3 Gründe für Permanent Make-up vor Ort',
    'Wintersaison/Feiertage: Warum jetzt ein guter Zeitpunkt für Powder Brows ist (Heilung ohne Sommersonne)',
  ],
  vertrauen: [
    'So läuft dein erster Termin ab – Schritt für Schritt',
    'Hygiene: Was bei jeder Behandlung frisch geöffnet wird',
    'Natürlich statt gemalt: wie Form und Farbe zu deinem Gesicht passen',
    'Ehrliche Beratung: wann Powder Brows nicht passen',
    'Auffrischung oder Korrektur von altem Permanent Make-up',
    'Ein Blick ins Homestudio in Meckelfeld: ruhig, persönlich, kein Durchlauf',
  ],
  buchung: [
    'Für wen sind Powder Brows ideal? (Lücken, ungleichmäßige oder kaum sichtbare Brauen, keine Lust aufs Nachzeichnen)',
    'Wie lange halten Powder Brows – und wann lohnt sich eine Auffrischung?',
    'Die häufigsten Fragen vor dem ersten Termin – beantwortet',
    'Dein Termin in Seevetal: Ablauf und Dauer auf einen Blick',
    'Lip Blush: frische Lippen ohne Lippenstift – für wen es passt',
  ],
};
// Gewichtung der Behandlungen (Hauptfokus PMU)
export const TREATMENT_MIX = ['powder-brows', 'powder-brows', 'powder-brows', 'lip-blush', 'lip-blush', 'powder-brows', 'lashlifting'];

// Buchungs-Stories ohne KI (Fallback)
export const BOOKING_STORIES = [
  { label: 'Powder Brows · Seevetal', headline: 'Morgens fertig – _ohne Stift._', body: 'Weiche, pudrige Brauen – passend zu dir.\nFreie Termine findest du online.' },
  { label: 'Termin buchen', headline: 'Dein Termin ist _3 Klicks_ entfernt.', body: 'Link in der Bio → Behandlung wählen → Wunschtermin.' },
  { label: 'Lip Blush · Seevetal', headline: 'Frische Lippen. _Jeden Tag._', body: 'Natürliche Farbe ohne Lippenstift-Look.\nHält ca. 1–3 Jahre.' },
  { label: 'Fragen?', headline: 'Unsicher, was zu dir _passt?_', body: 'Schreib mir per WhatsApp – ich berate dich ehrlich und ohne Druck.' },
  { label: 'Lashlifting', headline: 'Offener Blick – _ohne Extensions._', body: 'Natürlicher Schwung für deine Wimpern.\nHält ca. 4–6 Wochen.' },
];

// Veröffentlichungs-Rhythmus (Ortszeit Europe/Berlin). Wochentag: 0=So … 6=Sa
// 5 Feed-Beiträge pro Woche (oberes Ende der 3–5-Empfehlung, Buffer 2026)
export const FEED_SLOTS = [
  { dow: 1, time: '19:00' }, // Mo
  { dow: 2, time: '19:00' }, // Di
  { dow: 3, time: '19:00' }, // Mi
  { dow: 5, time: '18:30' }, // Fr
  { dow: 0, time: '18:30' }, // So – viele planen sonntags ihre Woche/Termine
];
// 4 Stories pro Tag – jede mit eigener Aufgabe (Reichweite durch tägliche Präsenz, Vertrauen, Buchung)
export const STORY_TIMES = ['09:30', '12:30', '16:30', '19:30'];
export const STORY_PLAN = { '09:30': 'wissen', '12:30': 'ergebnis', '16:30': 'vertrauen', '19:30': 'buchung' };

// Beiträge mit Fotos von Nikita – rotieren, jedes Mal ein anderer Wert im Fokus.
// Inhalte ausschließlich aus "Über mich" / Startseite der Website (nichts erfunden).
// {ME2} = optionales zweites Foto von Nikita
export const OWN_TEMPLATES = [
  {
    topic: 'werte', label: 'Meine Werte', hook: '3 Dinge, die mir _wichtiger_ sind als alles andere.',
    slides: [
      { type: 'text', headline: 'Beratung _ohne Druck._', body: 'Wir sprechen ehrlich darüber,\n**was bei dir realistisch ist.**' },
      { type: 'text', headline: 'Sauberkeit & _Hygiene._', body: 'Du sollst dich sicher fühlen –\n**vom ersten Moment an.**' },
      { type: 'text', headline: '_Präzision._', body: 'Form und Farbe müssen zu dir passen –\n**nicht zu einem Trend.**' },
    ],
  },
  {
    topic: 'werte', label: 'Mein Anspruch', hook: 'Natürlich statt _gemalt._',
    slides: [
      { type: 'text', headline: 'Kein _Einheitslook._', body: 'Jede Braue, jede Lippe wird an **dein Gesicht** angepasst – nicht an eine Schablone.' },
      { type: 'list', headline: 'Darauf kannst du dich verlassen', items: [
        { title: 'Präzise Vorzeichnung', text: 'Wir starten erst, wenn du dich wirklich wohlfühlst.' },
        { title: 'Passende Farbe', text: 'Abgestimmt auf Hautton, Unterton und Haarfarbe.' },
        { title: 'Weiche Übergänge', text: 'Für ein Ergebnis, das nicht „gemacht“ aussieht.' },
      ] },
    ],
  },
  {
    topic: 'werte', label: 'Ehrliche Beratung', hook: 'Ehrlich statt _schöngeredet._',
    slides: [
      { type: 'text', headline: 'Jede Haut ist _anders._', body: 'Hauttyp, Pflege und Stoffwechsel beeinflussen Haltbarkeit und Farbentwicklung.' },
      { type: 'text', headline: 'Deshalb sage ich dir _vorher_,', body: 'was bei dir realistisch zu erwarten ist –\n**auch wenn es mal nicht die schnellste Antwort ist.**' },
      { type: 'list', headline: 'In der Beratung klären wir', items: [
        { title: 'Dein Zielbild', text: 'Sehr natürlich oder etwas definierter?' },
        { title: 'Form & Farbe', text: 'Was zu deinem Gesicht und Hauttyp passt.' },
        { title: 'Pflege & Heilung', text: 'Was du für ein schönes Ergebnis tun kannst.' },
      ] },
    ],
  },
  {
    topic: 'werte', label: 'Hygiene', hook: 'Sauberkeit ist für mich _nicht verhandelbar._',
    slides: [
      { type: 'list', headline: 'Bei jeder Behandlung', items: [
        { title: 'Einweg-Nadelmodule', text: 'Neu geöffnet – nur für dich.' },
        { title: 'Einweg-Pigmentcups', text: 'Keine Mehrfachnutzung.' },
        { title: 'Handschuhe & Mundschutz', text: 'Dazu Desinfektion von Liege, Arbeitsbereich und Tools.' },
      ] },
      { type: 'text', headline: 'Damit du dich _sicher_ fühlst.', body: 'Und dich ganz auf dein Ergebnis freuen kannst.' },
    ],
  },
  {
    topic: 'werte', label: 'Deine Zeit bei mir', hook: 'Kein Stress. Kein _Durchlaufgefühl._',
    slides: [
      { type: 'text', headline: 'Ruhige _Atmosphäre._', body: 'In meinem Studio in Seevetal nehme ich mir **Zeit für dich** – von der Beratung bis zur Nachpflege.' },
      { type: 'list', headline: 'So läuft dein Termin ab', items: 'PROCESS' },
    ],
  },
  {
    topic: 'werte', label: 'Erfahrung', hook: 'Über _5 Jahre_ in der Beauty-Branche.',
    slides: [
      { type: 'text', headline: 'Zertifizierte _Permanent-Make-up-Artistin._', body: 'Mein Fokus ist klar: **natürliche Ergebnisse**, die zu deinem Gesicht passen.' },
      { type: 'text', headline: 'Auch für _Auffrischungen._', body: 'Ich arbeite auch bestehendes Permanent Make-up nach – nach ehrlicher Beratung.' },
    ],
  },
];

export const OWN_STORY_LINES = [
  ['Beratung _ohne Druck._', 'Wir klären alles in Ruhe.'],
  ['Natürlich statt _gemalt._', 'Form und Farbe passend zu dir.'],
  ['Hier nehme ich mir _Zeit für dich._', 'Beratung, Vorzeichnung, Behandlung – in Ruhe.'],
  ['Sauberkeit hat _Priorität._', 'Einweg-Material, nur für dich geöffnet.'],
  ['Hinter den _Kulissen._', 'Ein Blick in mein Homestudio in Seevetal.'],
  ['Ruhig. Sauber. _Persönlich._', 'NMY Cosmetics · Seevetal'],
  ['Form und Farbe müssen zu dir passen – _nicht zu einem Trend._', 'Schreib mir gern bei Fragen.'],
];

export const STUDIO_TEMPLATES = [
  { hook: 'Willkommen in meinem _Homestudio._', sub: 'Ruhig, sauber, persönlich – in Seevetal.', extra: ['Hier entstehen _deine Brauen._', 'Zeit _nur für dich._'] },
  { hook: 'Ein Ort zum _Wohlfühlen._', sub: 'Gut erreichbar aus Hamburg-Harburg und dem Umland.', extra: ['Alles _frisch vorbereitet._', 'Ruhe statt _Durchlauf._'] },
  { hook: 'Wo deine _Brauen_ entstehen.', sub: 'Mein Homestudio in Seevetal.', extra: ['Präzision braucht _gutes Licht._', 'Sauber bis ins _Detail._'] },
];

// Text im Video: großer Vorschlags-Pool (ehrlich, ruhig, ohne Versprechen). Zuletzt genutzte rücken nach hinten.
export const VIDEO_HOOKS = {
  'powder-brows': ['Deine Härchen bleiben.', 'Direkt danach – ungefiltert.', 'Weich statt Balken.', 'Vorgezeichnet. Freigegeben. Gestochen.', 'Erst die Form, dann die Farbe.', 'So sieht frisch gestochen aus.', 'Brauen, die zu dir passen.', 'Kein Stift. Kein Nachmalen.', 'Zart vorne, definiert hinten.', 'Dein Gesicht gibt die Form vor.', 'Sieht man, dass es gemacht ist?', 'Ehrlich: So sieht Tag 1 aus.'],
  'lip-blush': ['Mehr Farbe, weniger Lippenstift.', 'Frisch gestochen – ungefiltert.', 'Farbe, die zu deinem Hautton passt.', 'Sanfte Kontur statt harter Linie.', 'Tag 1: kräftiger, als es bleibt.', 'Deine Lippen – nur frischer.', 'Aquarell-Look, ganz natürlich.', 'Erst Farbe wählen, dann starten.', 'Blasse Lippen? Muss nicht sein.'],
  'lashlifting': ['Deine Wimpern – mit Schwung.', 'Ohne Kleber. Ohne Extensions.', 'Wacher Blick am Morgen.', 'Eine Stunde. Wochenlang Schwung.', 'Nur deine eigenen Wimpern.', 'Schwung statt Wimpernzange.', 'Wach aussehen – ganz natürlich.'],
  'browlifting': ['Fluffige Brauen – ganz ohne Farbe.', 'Geordnet statt widerspenstig.', 'Deine Härchen, neu sortiert.', 'Voller wirkende Brauen – natürlich.'],
  'microneedling': ['Zeit für deine Haut.', 'Ein frischer Teint – Schritt für Schritt.', 'Ruhige Behandlung, frischer Look.'],
};
