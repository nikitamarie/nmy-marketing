// Text-Pools für Bilder (Stories, Beiträge, Reels). Jeder Spruch darf frühestens nach 21 Tagen wieder
// erscheinen – egal ob Story, Reel oder Beitrag (siehe frisch.js). Deshalb hier bewusst viele Varianten.
// Regeln: immer „du“, ruhig und ehrlich, keine Heil- oder Ergebnisversprechen, nur Fakten aus brand.js.

// ---------- Ergebnis-Zeilen (Story mit echtem Kundinnen-Foto) ----------
export const RESULT_LINES = {
  'powder-brows': [
    'Weich. Pudrig. _Natürlich._', 'Natürlich statt _gemalt._', 'Morgens fertig – _ohne Stift._', 'Brauen, die _einfach da sind._',
    'Sanft betont, _nicht aufgemalt._', 'Deine Form – nur _klarer._', 'Pudrig statt _Balken._', 'Ein Hauch Schatten, _viel Wirkung._',
    'Aufwachen und _fertig sein._', 'Weiche Übergänge, _klare Form._', 'Passend zu _deinem Gesicht._', 'Weniger schminken. _Mehr Zeit._',
    'Brauen mit _Ruhe_ gemacht.', 'Fein schattiert, _ganz du._', 'Kein Stift. _Kein Nachzeichnen._', 'Rahmen für _deinen Blick._',
    'Definiert, aber _sanft._', 'Schattierung statt _harter Kante._', 'So weich kann _Permanent Make-up_ sein.', 'Gemacht für _deinen Alltag._',
    'Sport, Sauna, Regen – _Brauen bleiben._', 'Symmetrie, die _natürlich_ wirkt.', 'Mehr Fülle, _gleicher Typ._', 'Zarter Puder-Look, _jeden Tag._',
    'Ruhig gestochen, _sauber gesetzt._', 'Das Ergebnis von _guter Vorzeichnung._', 'Brauen, die zu _dir_ gehören.', 'Unaufgeregt _schön._',
    'Frisch gestochen, _ehrlich gezeigt._', 'Deine Brauen. _Nur sortierter._',
  ],
  'lip-blush': [
    'Frische Farbe – _ohne Lippenstift._', 'Lippen, die _frisch_ wirken.', 'Aquarell statt _Lippenstift-Look._', 'Mehr Farbe, _klarere Kontur._',
    'Ein Hauch Farbe, der _bleibt._', 'Deine Lippen – _nur frischer._', 'Farbe für _jeden Tag._', 'Kein Nachziehen. _Kein Abfärben._',
    'Weich getönt, _klar umrandet._', 'Lippen mit _Kontur._', 'Zartes Rosé, _natürlicher Look._', 'Farbe, die zu _deinem Hautton_ passt.',
    'Aus blass wird _frisch._', 'Lippenfarbe, die _mitgeht._', 'Kräftig gestochen, _weich verheilt._', 'Kussecht – _ganz ohne Stift._',
    'Frische für _deine Lippen._', 'Der Lippenstift kann _Pause machen._', 'Sanfte Farbe, _starke Wirkung._', 'Konturen, die _sitzen._',
    'Mehr Definition, _gleicher Mund._', 'Lip Blush – _frisch gestochen._',
  ],
  lashlifting: [
    'Offener Blick – _ohne Extensions._', 'Schwung für deine _Naturwimpern._', 'Wach aussehen, _ganz natürlich._', 'Deine Wimpern – _mit Schwung._',
    'Ohne Kleber. _Ohne Extensions._', 'Wimpernzange? _Brauchst du nicht._', 'Eine Stunde, _wochenlang Schwung._', 'Nur deine _eigenen_ Wimpern.',
    'Mehr Blick, _weniger Mascara._', 'Geschwungen statt _gerade._', 'Frischer Blick _am Morgen._', 'Lashlifting – _direkt danach._',
    'Schwung, der zu _dir_ passt.', 'Deine Wimpern, _neu in Form._',
  ],
  browlifting: [
    'Gepflegte Brauen – _ganz natürlich._', 'Fluffige Brauen – _ohne Farbe._', 'Geordnet statt _widerspenstig._', 'Deine Härchen, _neu sortiert._',
    'Voller wirkende Brauen – _ganz ohne Nadel._', 'Brauen in _Form gebracht._', 'Gebürstet, _gepflegt, fertig._', 'Browlifting – _direkt danach._',
    'Mehr Fülle _für deine Brauen._', 'Weniger Gel, _mehr Form._',
  ],
  microneedling: [
    'Frische für _deine Haut._', 'Zeit für _deine Haut._', 'Ein frischerer _Teint._', 'Haut, die gleichmäßiger _wirkt._',
    'Pflege, die _tiefer_ geht.', 'Schritt für Schritt _zu frischer Haut._', 'Ruhige Behandlung, _frischer Look._', 'Microneedling – _ehrlich gezeigt._',
    'Gönn deiner Haut _eine Pause._', 'Ein Termin _nur für dich._',
  ],
};

// ---------- Kurzer Untertitel unter dem Spruch (wird variiert, sonst leer) ----------
export const SUBS = {
  'powder-brows': [
    'Weiche, pudrige Augenbrauen – passend zu deinem Gesicht.', 'Maschinelle Schattierung – ohne Schnitte in der Haut.', 'Form und Farbe abgestimmt auf deinen Typ.',
    'Für alle, die morgens Zeit sparen möchten.', 'Erst Vorzeichnung, dann Behandlung – in Ruhe.', 'Auch für fettige, empfindliche oder reife Haut geeignet.',
    'Weich schattiert statt hart gezeichnet.', 'Natürlich betont – nichts wirkt aufgemalt.', 'Frisch gestochen kräftiger, abgeheilt weicher.',
    'Haltbarkeit meist 2–5 Jahre – je nach Haut.', 'Dein Zielbild klären wir vorher gemeinsam.', 'Deine Brauen, nur definierter.',
  ],
  'lip-blush': [
    'Natürliche Lippenfarbe und eine harmonischere Kontur.', 'Aquarell-Finish statt Lippenstift-Look.', 'Gleicht blasse Bereiche sanft aus.',
    'Kontur optisch klarer – ganz ohne Stift.', 'Farbe abgestimmt auf deinen Hautton.', 'Direkt danach intensiver, abgeheilt weich.',
    'Haltbarkeit meist 1–3 Jahre – je nach Pflege.', 'Für frische Lippen am Morgen.', 'Dein Farbton entsteht in der Beratung.', 'Sanft gestochen, ehrlich gezeigt.',
  ],
  lashlifting: [
    'Natürlicher Schwung für deine eigenen Wimpern.', 'Hält ca. 4–6 Wochen – je nach Wimpernzyklus.', 'Ohne Extensions, ohne Kleber.',
    'In 50–60 Minuten zu offenem Blick.', 'Auf Wunsch mit Färben.', 'Für einen wachen Blick ohne Wimpernzange.', 'Pflegeleicht und ganz du.', 'Deine Naturwimpern im Mittelpunkt.',
  ],
  browlifting: [
    'Geordnete, gepflegte Brauen.', 'Ganz ohne Nadel und Farbe.', 'Für fluffige, voller wirkende Brauen.', 'In 50–60 Minuten in Form.', 'Deine Härchen, sanft ausgerichtet.', 'Pflegeleicht im Alltag.',
  ],
  microneedling: [
    'Kosmetische Behandlung für ein frischeres Hautbild.', 'Meist 3–4 Sitzungen im Abstand von 4 Wochen.', 'Ca. 60 Minuten Zeit für deine Haut.',
    'Mit Hygiene und passender Nachpflege.', 'Realistische Erwartungen inklusive.', 'Ruhig, sauber, persönlich.',
  ],
};

// ---------- Hooks für Feed-Beiträge aus deinen Uploads (Titelbild) ----------
export const POST_HOOKS = {
  'powder-brows': [
    'Natürlich statt _gemalt._', 'Brauen, die _morgens schon da sind._', 'Weich, pudrig, _passend zu dir._', 'Sehen Powder Brows künstlich aus?',
    'Morgens fertig – _ohne Stift._', 'So sieht _frisch gestochen_ aus.', 'Erst die Form, _dann die Farbe._', 'Weich statt _Balken._',
    'Vorgezeichnet. Freigegeben. _Gestochen._', 'Deine Härchen _bleiben._', 'Ehrlich gezeigt: _Powder Brows._', 'Schattiert, nicht _gezeichnet._',
    'Das passiert bei _Powder Brows._', 'Wie natürlich können _Powder Brows_ sein?', 'Ein Termin, _jahrelang Ruhe._', 'Keine Schnitte, _nur Schattierung._',
  ],
  'lip-blush': [
    'Frische Lippen – _ohne Lippenstift._', 'Aquarell statt _Lippenstift-Look._', 'Mehr Farbe. _Klarere Kontur._', 'Lippen, die _frisch_ wirken.',
    'So sieht Lip Blush _direkt danach_ aus.', 'Lip Blush – _ehrlich gezeigt._', 'Farbe, die _bleibt._', 'Wie stark wird _die Farbe?_',
    'Kontur statt _harter Linie._', 'Weniger Lippenstift, _mehr Zeit._', 'Lip Blush: _vorher und nachher._', 'Frisch gestochen: _so kräftig ist es._',
  ],
  lashlifting: [
    'Offener Blick – _ohne Extensions._', 'Schwung für deine _Naturwimpern._', 'Wach aussehen, _ganz natürlich._', 'Lashlifting – _ehrlich gezeigt._',
    'Eine Stunde, _wochenlang Schwung._', 'Nur deine _eigenen_ Wimpern.', 'Mehr Blick, _weniger Mascara._', 'Tschüss, _Wimpernzange._',
  ],
  browlifting: [
    'Gepflegte Brauen – _ganz ohne Nadel._', 'Form und Fülle _für deine Brauen._', 'Fluffig, gepflegt, _natürlich._', 'Browlifting – _ehrlich gezeigt._',
    'Geordnet statt _widerspenstig._', 'Deine Brauen, _neu sortiert._',
  ],
  microneedling: [
    'Für einen _frischeren_ Teint.', 'Haut, die _gleichmäßiger_ wirkt.', 'Microneedling – _ehrlich erklärt._', 'Zeit für _deine Haut._',
    'Was passiert beim _Microneedling?_', 'Schritt für Schritt _zu frischer Haut._',
  ],
};

// ---------- Überschriften für wiederkehrende Folien im Beitrag ----------
export const PROCESS_HEADS = ['So läuft dein Termin ab', 'Dein Termin – Schritt für Schritt', 'Von der Beratung bis zum Ergebnis', 'So entsteht _dein_ Ergebnis',
  'Was dich beim Termin erwartet', 'In drei Schritten zu _deinem_ Look', 'Erst reden, dann zeichnen', 'So arbeite ich', 'Dein Ablauf bei mir', 'Ruhig, Schritt für Schritt'];
export const FACTS_HEADS = ['Gut zu wissen', 'Kurz & ehrlich', 'Die Fakten', 'Das solltest du wissen', 'Auf einen Blick', 'Was du wissen solltest',
  'Ehrliche Zahlen', 'Bevor du buchst', 'Die wichtigsten Infos', 'Zum Merken'];
export const HEALED_CAPTIONS = {
  'powder-brows': ['Frisch gestochen wirkt die Farbe kräftiger – nach ca. 4 Wochen zeigt sich das **abgeheilte Ergebnis**.', 'Direkt danach intensiver – abgeheilt **weicher und heller**.', 'Die Farbe setzt sich in den ersten Wochen – **das Endergebnis** zeigt sich nach ca. 4 Wochen.'],
  'lip-blush': ['Direkt nach der Behandlung ist die Farbe intensiver – abgeheilt wirkt sie **weich und natürlich**.', 'Frisch gestochen kräftig – nach der Heilung **deutlich zarter**.', 'Die ersten Tage wirkt sie stärker – **abgeheilt natürlich**.'],
};

// ---------- Wissens-Stories (morgens, Text) ----------
export const WISSEN_STORIES = [
  { label: 'Mythos oder Fakt', headline: 'Powder Brows sehen künstlich aus?', body: '**Mythos.** Mit präziser Vorzeichnung und passender Farbe wirken sie weich und typgerecht.' },
  { label: 'Gut zu wissen', headline: 'Warum sind die Brauen anfangs _dunkler?_', body: 'Frisch gestochen wirkt die Farbe kräftiger.\nNach ca. 4 Wochen zeigt sich das abgeheilte Ergebnis.' },
  { label: 'Lip Blush', headline: 'Frische Farbe. _Jeden Tag._', body: 'Lip Blush gleicht blasse Bereiche aus –\nohne Lippenstift-Look.' },
  { label: 'Lashlifting', headline: 'Offener Blick – _ohne Extensions._', body: 'Natürlicher Schwung für deine Naturwimpern.\nHält ca. 4–6 Wochen.' },
  { label: 'Gut zu wissen · Powder Brows', headline: 'Wie lange halten _Powder Brows?_', body: 'Meist 2–5 Jahre.\nHauttyp, Pflege und Sonne spielen mit.' },
  { label: 'Gut zu wissen · Lip Blush', headline: 'Wie lange hält _Lip Blush?_', body: 'Meist 1–3 Jahre.\nPflege, Sonne und Stoffwechsel spielen mit.' },
  { label: 'Gut zu wissen · Lip Blush', headline: 'Warum ist die Farbe anfangs _kräftiger?_', body: 'Direkt danach wirkt sie intensiver –\nabgeheilt weich und natürlich.' },
  { label: 'Gut zu wissen · Lashlifting', headline: 'Wie lange hält ein _Lashlifting?_', body: 'Ca. 4–6 Wochen – je nach Wimpernzyklus und Pflege.' },
  { label: 'Mythos oder Fakt', headline: 'Powder Brows = _Microblading?_', body: '**Nein.** Powder Brows werden maschinell schattiert – ohne Schnitte in der Haut.' },
  { label: 'Mythos oder Fakt', headline: 'Nur für _trockene_ Haut?', body: '**Mythos.** Powder Brows eignen sich auch für fettige, empfindliche oder reife Haut.' },
  { label: 'Heilung', headline: 'Die kleine Kruste? _Dranlassen._', body: 'Bitte nicht abkratzen.\nSie löst sich von selbst – das schützt die Farbe.' },
  { label: 'Heilung', headline: 'Nach 7–10 Tagen _durchatmen._', body: 'Dann ist die oberflächliche Heilung meist abgeschlossen.\nDas Endergebnis zeigt sich nach ca. 4 Wochen.' },
  { label: 'Pflege-Tipp', headline: 'Sonne? _Erst mal Pause._', body: 'In der Heilphase lieber Sonne, Sauna und Solarium meiden –\nso bleibt die Farbe schön.' },
  { label: 'Pflege-Tipp', headline: 'Sport nach dem _Termin?_', body: 'Starkes Schwitzen in der Heilphase besser vermeiden.\nDanach ist alles wieder erlaubt.' },
  { label: 'Gut zu wissen', headline: 'Wann ist eine _Auffrischung_ sinnvoll?', body: 'Oft nach 12–24 Monaten.\nWir schauen gemeinsam, ob es schon nötig ist.' },
  { label: 'Gut zu wissen', headline: 'Warum ein _zweiter Termin?_', body: 'Nach ca. 6 Wochen ist alles abgeheilt.\nDann wird Farbe oder Form bei Bedarf feinjustiert.' },
  { label: 'Gut zu wissen', headline: 'Wann ich _nicht_ steche.', body: 'Bei akuten Hautentzündungen, bestimmten Autoimmunerkrankungen oder in Schwangerschaft und Stillzeit warten wir lieber.' },
  { label: 'Gut zu wissen · Lip Blush', headline: 'Welche Farbe passt _zu mir?_', body: 'Das entscheiden wir gemeinsam –\nabgestimmt auf Hautton und Wunsch.' },
  { label: 'Gut zu wissen · Lip Blush', headline: 'Wirkt Lip Blush wie _Lippenstift?_', body: '**Nein.** Das Finish ist eher wie Aquarell – zart, frisch und natürlich.' },
  { label: 'Gut zu wissen · Lip Blush', headline: 'Herpes-Neigung? _Sag es mir._', body: 'Sprich es in der Beratung an –\ndann planen wir den Termin passend.' },
  { label: 'Gut zu wissen · Lashlifting', headline: 'Lashlifting oder _Extensions?_', body: 'Beim Lifting bleiben es deine eigenen Wimpern –\nohne Kleber, ohne Auffüllen.' },
  { label: 'Gut zu wissen · Lashlifting', headline: 'Wimpern _färben_ dazu?', body: 'Auf Wunsch ja – das macht den Blick noch etwas definierter.' },
  { label: 'Gut zu wissen · Browlifting', headline: 'Was ist _Browlifting?_', body: 'Die Härchen werden sanft in Form gebracht –\nganz ohne Nadel und ohne Farbe.' },
  { label: 'Gut zu wissen · Microneedling', headline: 'Wie oft _Microneedling?_', body: 'Meist 3–4 Sitzungen im Abstand von je 4 Wochen.' },
  { label: 'Ablauf', headline: 'Wie lange dauert _Powder Brows?_', body: 'Ca. 1,5–2,5 Stunden.\nBeratung und Vorzeichnung gehören in Ruhe dazu.' },
  { label: 'Ablauf', headline: 'Was ist _Brow-Mapping?_', body: 'Ich messe dein Gesicht aus und zeichne vor.\nErst wenn du „Ja, genau so“ sagst, geht es los.' },
  { label: 'Gut zu wissen', headline: 'Altes PMU – _geht da noch was?_', body: 'Oft ja. Nach einer ehrlichen Beratung frische ich bestehendes Permanent Make-up auf.' },
  { label: 'Mythos oder Fakt', headline: 'Permanent Make-up hält _für immer?_', body: '**Mythos.** Die Farbe verblasst mit der Zeit – deshalb gibt es Auffrischungen.' },
  { label: 'Gut zu wissen', headline: 'Was bringe ich _mit?_', body: 'Gern Fotos von Looks, die dir gefallen –\nund deinen Lieblingslippenstift für Lip Blush.' },
  { label: 'Pflege-Tipp', headline: 'Die ersten Tage _nach Lip Blush._', body: 'Die Lippen können sich etwas trocken anfühlen.\nDie Pflegeanleitung bekommst du von mir mit.' },
  { label: 'Gut zu wissen', headline: 'Natürlich oder _definierter?_', body: 'Beides ist möglich.\nDein Zielbild klären wir vor dem ersten Strich.' },
];

// ---------- Vertrauens-Stories (nachmittags, Text oder mit Foto von dir / dem Studio) ----------
export const TRUST_STORIES = [
  { label: 'Hygiene', headline: 'Nur für _dich_ geöffnet.', body: 'Einweg-Nadelmodule, Einweg-Pigmentcups,\nHandschuhe und Mundschutz – bei jeder Behandlung.' },
  { label: 'Korrektur', headline: 'Altes PMU _verblasst?_', body: 'Ich frische auch bestehendes Permanent Make-up auf – nach ehrlicher Beratung.' },
  { label: 'Ablauf', headline: 'Wir starten erst, wenn du sagst: _„Ja, genau so.“_', body: 'Beratung, Vorzeichnung, Behandlung – in Ruhe und ohne Druck.' },
  { label: 'Seevetal', headline: 'Ruhig. Sauber. _Persönlich._', body: 'Mein Studio in Seevetal – gut erreichbar aus Harburg und dem Umland.' },
  { label: 'Ablauf', headline: 'Wozu der _Nachtermin?_', body: 'Nach ca. 6 Wochen ist alles abgeheilt.\nDann schauen wir, ob Farbe oder Form noch angepasst werden.' },
  { label: 'Zeit für dich', headline: 'Plane dir _Zeit_ ein.', body: 'Powder Brows dauern ca. 1,5–2,5 Stunden.\nFür Beratung und Vorzeichnung nehmen wir uns Ruhe.' },
  { label: 'Fragen?', headline: 'Frag mich _alles._', body: 'Unsicher, ob Permanent Make-up zu dir passt?\nSchreib mir per WhatsApp.' },
  { label: 'Hygiene', headline: 'Sauberkeit hat _Priorität._', body: 'Desinfektion von Liege, Arbeitsbereich und Tools –\nvor jeder Kundin.' },
  { label: 'Beratung', headline: 'Ehrlich statt _schöngeredet._', body: 'Ich sage dir vorher, was bei dir realistisch ist –\nauch wenn es nicht die schnellste Antwort ist.' },
  { label: 'Beratung', headline: 'Beratung _ohne Druck._', body: 'Du entscheidest in Ruhe.\nFragen sind ausdrücklich erwünscht.' },
  { label: 'Mein Anspruch', headline: 'Kein _Einheitslook._', body: 'Jede Braue, jede Lippe wird an dein Gesicht angepasst –\nnicht an eine Schablone.' },
  { label: 'Homestudio', headline: 'Kein Durchlauf. _Nur du._', body: 'In meinem Homestudio bist du die einzige Kundin –\nruhig und persönlich.' },
  { label: 'Über mich', headline: 'Zertifiziert & _mit Herz dabei._', body: 'Über 5 Jahre in der Beauty-Branche –\nmit Fokus auf natürliche Ergebnisse.' },
  { label: 'Seevetal', headline: 'Aus Harburg? _Fast nebenan._', body: 'Mein Studio in Meckelfeld / Seevetal ist gut erreichbar –\nauch aus Buchholz und Winsen.' },
  { label: 'Ablauf', headline: 'Vorher sehen, _was du bekommst._', body: 'Die Vorzeichnung zeigt dir Form und Verlauf –\nbevor auch nur ein Strich gestochen wird.' },
  { label: 'Mein Anspruch', headline: 'Lieber _zarter_ beginnen.', body: 'Nachlegen geht immer.\nDeshalb arbeite ich beim ersten Termin eher sanft.' },
  { label: 'Fragen?', headline: 'Unsicher? _Schreib mir einfach._', body: 'Per WhatsApp beantworte ich dir alle Fragen –\nunverbindlich.' },
  { label: 'Nachsorge', headline: 'Ich lasse dich _nicht allein._', body: 'Du bekommst eine klare Pflegeanleitung mit –\nund kannst mich jederzeit fragen.' },
  { label: 'Hygiene', headline: 'Frisch geöffnet. _Jedes Mal._', body: 'Nadelmodule und Pigmentcups sind Einwegmaterial –\nnur für deine Behandlung.' },
  { label: 'Zeit für dich', headline: 'Me-Time statt _Termin-Stress._', body: 'Lehn dich zurück – ich nehme mir Zeit für dich.' },
  { label: 'Mein Anspruch', headline: 'Präzision statt _Tempo._', body: 'Gute Ergebnisse brauchen Ruhe –\nbei jeder einzelnen Braue.' },
  { label: 'Beratung', headline: 'Passt das _zu mir?_', body: 'Genau das klären wir in der Beratung –\nehrlich und ohne Verkaufsdruck.' },
  { label: 'Korrektur', headline: 'Auffrischen statt _neu anfangen._', body: 'Ist die Farbe verblasst, frische ich sie nach Beratung auf.' },
  { label: 'Mein Anspruch', headline: 'Form und Farbe müssen zu dir passen – _nicht zu einem Trend._', body: 'Dafür nehme ich mir vor jedem Termin Zeit.' },
];

// Überschriften für echte Kundenstimmen (Text der Bewertung bleibt unverändert)
export const REVIEW_HEADS = ['Das sagen _Kundinnen._', 'In ihren _Worten._', 'Ehrlich _gesagt._', 'Echtes _Feedback._', 'Danke für _diese Worte._',
  'Was hängen _bleibt._', 'Gesagt von _einer Kundin._', 'Feedback, das _berührt._', 'So war\'s _für sie._', 'Eine Stimme von _vielen._',
  'Worte, die _freuen._', 'Echte Erfahrung, _echte Worte._', 'Nach dem _Termin._', 'Kundinnen _erzählen._'];

// ---------- Buchungs-Stories (abends, Ersatz wenn die KI nichts liefert) ----------
export const BOOKING_STORIES = [
  { label: 'Powder Brows · Seevetal', headline: 'Morgens fertig – _ohne Stift._', body: 'Weiche, pudrige Brauen – passend zu dir.\nFreie Termine findest du online.' },
  { label: 'Termin buchen', headline: 'Dein Termin ist _3 Klicks_ entfernt.', body: 'Link in der Bio → Behandlung wählen → Wunschtermin.' },
  { label: 'Lip Blush · Seevetal', headline: 'Frische Lippen. _Jeden Tag._', body: 'Natürliche Farbe ohne Lippenstift-Look.\nHält ca. 1–3 Jahre.' },
  { label: 'Fragen?', headline: 'Unsicher, was zu dir _passt?_', body: 'Schreib mir per WhatsApp – ich berate dich ehrlich und ohne Druck.' },
  { label: 'Lashlifting', headline: 'Schwung für die _nächsten Wochen._', body: 'Natürlicher Schwung für deine Wimpern.\nHält ca. 4–6 Wochen.' },
  { label: 'Powder Brows · Seevetal', headline: 'Bereit für _Brauen ohne Aufwand?_', body: 'Freie Termine findest du über den Link in meiner Bio.' },
  { label: 'Lip Blush · Seevetal', headline: 'Lust auf _frischere Lippen?_', body: 'Freie Termine findest du online –\nFragen gern per WhatsApp.' },
  { label: 'Termin buchen', headline: 'Neue Termine sind _online._', body: 'Schau dir an, was frei ist – Link in der Bio.' },
  { label: 'Termin buchen', headline: 'Dein Wunschtermin? _Schau rein._', body: 'Behandlung wählen, Zeit aussuchen – fertig.' },
  { label: 'Powder Brows · Seevetal', headline: 'Nie wieder _Brauen nachmalen._', body: 'Powder Brows in Seevetal –\nTermine findest du in meiner Bio.' },
  { label: 'Lashlifting', headline: 'Wacher Blick – _ganz ohne Aufwand._', body: 'Lashlifting in 50–60 Minuten.\nTermine über den Link in der Bio.' },
  { label: 'Beratung', headline: 'Erst mal nur _Fragen?_', body: 'Gern! Schreib mir per WhatsApp –\nganz unverbindlich.' },
  { label: 'Termin buchen', headline: 'Zeit für _dich_ eintragen.', body: 'Freie Termine findest du online – ich freu mich auf dich.' },
  { label: 'Lip Blush · Seevetal', headline: 'Farbe, die _morgens schon da ist._', body: 'Lip Blush in Seevetal –\nTermine über den Link in der Bio.' },
  { label: 'Powder Brows · Seevetal', headline: 'Vorher nachzeichnen, _nachher nicht mehr._', body: 'Freie Termine findest du online.' },
  { label: 'Termin buchen', headline: 'Ein Termin, der sich _lohnt._', body: 'Beratung, Vorzeichnung, Behandlung – in Ruhe.\nLink in der Bio.' },
];

// ---------- „Neu im Feed“-Stories ----------
export const REPOST_FEED = ['Neuer Beitrag ist _online._', 'Frisch im _Feed._', 'Neu auf meinem _Profil._', 'Schon _gesehen?_', 'Gerade _gepostet._',
  'Neuer Post – _schau vorbei._', 'Das ist _neu._', 'Neu für _dich._', 'Gerade online _gegangen._', 'Neues aus dem _Studio._',
  'Ein neuer Beitrag _wartet._', 'Frisch _veröffentlicht._', 'Neu im Profil – _jetzt ansehen._', 'Heute _neu._'];
export const REPOST_REEL = ['Neues _Reel_ ist online.', 'Frisches _Reel._', 'Schon das neue _Reel_ gesehen?', 'Neues Video – _schau rein._',
  'Gerade _gepostet._', 'Reel _ist online._', 'Neu: _ein Video für dich._', 'Ton an – _neues Reel._', 'Video _ist da._', 'Heute neu: _ein Reel._',
  'Frisch aus dem _Studio._', 'Kurz reinschauen? _Neues Reel._', 'Ein neues Video _wartet._', 'Jetzt im _Profil._'];

// ---------- Persönliche Stories mit Foto von dir / dem Studio ----------
export const OWN_STORY_LINES = [
  ['Beratung _ohne Druck._', 'Wir klären alles in Ruhe.'],
  ['Natürlich statt _gemalt._', 'Form und Farbe passend zu dir.'],
  ['Hier nehme ich mir _Zeit für dich._', 'Beratung, Vorzeichnung, Behandlung – in Ruhe.'],
  ['Sauberkeit hat _Priorität._', 'Einweg-Material, nur für dich geöffnet.'],
  ['Hinter den _Kulissen._', 'Ein Blick in mein Homestudio in Seevetal.'],
  ['Ruhig. Sauber. _Persönlich._', 'NMY Cosmetics · Seevetal'],
  ['Form und Farbe müssen zu dir passen – _nicht zu einem Trend._', 'Schreib mir gern bei Fragen.'],
  ['Hallo, ich bin _Nikita._', 'Zertifizierte Permanent-Make-up-Artistin.'],
  ['Heute im _Studio._', 'Alles vorbereitet für die nächste Kundin.'],
  ['Mein Lieblingsmoment: _„Ja, genau so.“_', 'Wenn die Vorzeichnung perfekt sitzt.'],
  ['Hier passiert _die Magie._', 'Ruhig, hell, persönlich.'],
  ['Mit Liebe _zum Detail._', 'Jede Braue bekommt meine volle Aufmerksamkeit.'],
  ['Kein Durchlauf. _Nur du._', 'Mein Homestudio in Seevetal.'],
  ['Fragen? _Ich bin da._', 'Schreib mir gern per WhatsApp.'],
  ['Ein Ort zum _Ankommen._', 'Gut erreichbar aus Harburg und Umgebung.'],
  ['Präzision braucht _Ruhe._', 'Deshalb nehme ich mir Zeit.'],
];

// Video-Texte (Vorschläge beim Upload) – zusätzlich zu POST_HOOKS
export const VIDEO_HOOKS_EXTRA = {
  'powder-brows': ['Direkt danach – ungefiltert.', 'So sieht frisch gestochen aus.', 'Brauen, die zu dir passen.', 'Vom Vorzeichnen bis zum Ergebnis.', 'Kein Filter. Nur Brauen.',
    'Schattierung im Zeitraffer.', 'Wie weich können Brauen sein?', 'Vorzeichnung: Ja, genau so.', 'Das letzte Mal Brauen nachmalen.', 'Tag 1 – ehrlich gezeigt.'],
  'lip-blush': ['Frisch gestochen – ungefiltert.', 'Farbe, die zu deinem Hautton passt.', 'Sanfte Kontur statt harter Linie.', 'Tag 1: kräftiger, als es bleibt.', 'Deine Lippen – nur frischer.',
    'Lip Blush im Zeitraffer.', 'Kein Filter. Nur Farbe.', 'So entsteht die Kontur.'],
  lashlifting: ['Deine Wimpern – mit Schwung.', 'Schwung statt Wimpernzange.', 'Vorher gerade, jetzt geschwungen.', 'Lashlifting im Zeitraffer.', 'Kein Filter. Nur Wimpern.'],
  browlifting: ['Fluffige Brauen – ganz ohne Farbe.', 'Deine Härchen, neu sortiert.', 'Voller wirkende Brauen – natürlich.', 'Browlifting im Zeitraffer.'],
  microneedling: ['Zeit für deine Haut.', 'Ein frischer Teint – Schritt für Schritt.', 'Ruhige Behandlung, frischer Look.'],
};

// Hooks für Beiträge mit Fotos von dir (wenn die Vorlagen-Hooks gerade gesperrt sind)
export const OWN_HOOKS = ['Wer steckt hinter _NMY Cosmetics?_', 'Darauf kannst du dich _verlassen._', 'Das ist mir _wichtig._', 'Mein Versprechen: _Ehrlichkeit._',
  'Mit Liebe _zum Detail._', 'Hinter jeder Braue: _ich._', 'So arbeite _ich._', 'Ein Studio, _eine Kundin._', 'Ruhe ist mein _Standard._', 'Ganz _persönlich._'];
