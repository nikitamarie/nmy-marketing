// Sprech-Reels: fertige Skripte, die Nikita in die Kamera spricht (20–40 Sek.).
// Rechtlich: nur Fakten aus BRAND_FACTS/TREATMENTS, keine Heil- oder Ergebnisversprechen, keine Preise,
// keine Herabsetzung anderer Studios/Methoden, Ort nur „Meckelfeld / Seevetal“, Ansprache immer „du“.
// Aufbau: big (Schlagwort für den Effekt „Text hinter dir“) · hooks (3 Varianten zur Wahl: say = erster Satz, text = steht im Video) · points · close · caption · tip.
// Hook-Typen nach Recherche (Dez. 2026): Fehler/Warnung, Zielgruppe direkt ansprechen („Wenn du …“), Angst-/Neugier-Frage,
// Zahl/Liste, ehrliche Aussage. Welcher Typ bei Nikitas Publikum gewinnt, lernt die App aus der Reichweite (hookStats).
import { TREATMENTS, CTA_TEXT, hashtags } from './brand.js';
import { getSetting, setSetting } from './util.js';

export const HOOK_TYPES = {
  warnung: 'Fehler / Warnung',
  direkt: 'Direkt an dich',
  frage: 'Neugier-Frage',
  liste: 'Zahl / Liste',
  ehrlich: 'Ehrliche Ansage',
};
// Startreihenfolge, solange noch keine eigenen Zahlen da sind
const START_RANK = ['warnung', 'direkt', 'frage', 'liste', 'ehrlich'];

const h = (type, say, text) => ({ type, say, text });

export const TALK_REELS = [
  {
    id: 'b-3fragen', big: '3 FRAGEN', t: 'powder-brows', format: 'Tipps', title: '3 Fragen vor Powder Brows',
    hooks: [
      h('liste', 'Bevor du dir Powder Brows machen lässt, stell diese drei Fragen.', '3 Fragen vor _Powder Brows_'),
      h('warnung', 'Buch keine Powder Brows, bevor du diese drei Fragen gestellt hast.', 'Erst fragen, _dann buchen._'),
      h('direkt', 'Wenn du über Powder Brows nachdenkst, speicher dir dieses Video.', 'Du willst _Powder Brows?_'),
    ],
    points: [
      'Erstens: Wird mit Einweg-Nadelmodulen gearbeitet? Bei mir ist das immer so.',
      'Zweitens: Wird die Form vorher vorgezeichnet – und darfst du mitentscheiden?',
      'Drittens: Bekommst du eine Anleitung für die Heilung? Die ersten Wochen sind wichtig.',
    ],
    close: 'Speicher dir das Video für deine Beratung.',
    caption: 'Powder Brows in Seevetal bei Hamburg: 3 Fragen, die du vorher stellen solltest. Eine gute Beratung beantwortet sie dir, bevor überhaupt jemand zur Nadel greift.',
    tip: 'Zähl mit den Fingern mit (1, 2, 3) – das hält Zuschauerinnen bis zum Ende.',
  },
  {
    id: 'b-dunkler', big: 'HEILUNG', t: 'powder-brows', format: 'Wissen', title: 'Warum sie erst dunkler sind',
    hooks: [
      h('frage', 'Deine Brauen sind nach der Behandlung zu dunkel? Das ist am Anfang normal.', 'Zu dunkel? _Das ist normal._'),
      h('warnung', 'Bewerte deine Powder Brows bitte nicht in der ersten Woche.', 'Nicht in Woche 1 _bewerten._'),
      h('direkt', 'Wenn du gerade frische Powder Brows hast und erschrickst – hör kurz zu.', 'Frische Brauen? _Keine Panik._'),
    ],
    points: [
      'Frisch gestochen wirkt die Farbe kräftiger, als sie später ist.',
      'Nach etwa sieben bis zehn Tagen ist die Haut oberflächlich verheilt.',
      'Das Endergebnis siehst du nach ungefähr vier Wochen.',
    ],
    close: 'Und ganz wichtig: Krusten nicht abkratzen.',
    caption: 'Powder Brows Heilung – was in den ersten 4 Wochen passiert. Häufige Frage aus meinem Studio in Meckelfeld / Seevetal: Warum sind die Brauen am Anfang so dunkel?',
    tip: 'Ideal mit einem Frisch-gestochen-Foto in der Hand (nur mit Einwilligung der Kundin).',
  },
  {
    id: 'b-unterschied', big: 'UNTERSCHIED', t: 'powder-brows', format: 'Erklärt', title: 'Powder Brows vs. Microblading',
    hooks: [
      h('frage', 'Powder Brows oder Microblading – wo ist eigentlich der Unterschied?', 'Powder Brows oder _Microblading?_'),
      h('direkt', 'Wenn du dich zwischen Powder Brows und Microblading nicht entscheiden kannst – hier der Unterschied.', 'Powder oder Blading? _Hier._'),
      h('liste', 'Powder Brows und Microblading in dreißig Sekunden erklärt.', 'Der Unterschied _in 30 Sek._'),
    ],
    points: [
      'Beim Microblading werden feine Härchenstriche gesetzt.',
      'Powder Brows sind eine maschinelle Schattierung – ohne Schnitte, mit weichem, pudrigem Look.',
      'Was besser zu dir passt, hängt von deiner Haut und deinem Wunsch ab. Powder Brows eignen sich auch für fettige, empfindliche oder reife Haut.',
    ],
    close: 'Ich arbeite mit Powder Brows – und berate dich ehrlich, ob das für dich passt.',
    caption: 'Powder Brows oder Microblading? Der Unterschied einfach erklärt – von deiner PMU-Artistin in Seevetal bei Hamburg-Harburg.',
    tip: 'Ruhig erklären, keine andere Methode schlechtreden – das wirkt kompetent und ist rechtlich sauber.',
  },
  {
    id: 'b-ersttermin', big: 'ABLAUF', t: 'powder-brows', format: 'Ablauf', title: 'So läuft dein erster Termin',
    hooks: [
      h('direkt', 'Wenn du Angst vor deinem ersten Brauen-Termin hast: So läuft er bei mir ab.', 'Angst vorm _ersten Termin?_'),
      h('liste', 'Dein erster Termin bei mir – in vier Schritten.', 'Dein Termin _in 4 Schritten_'),
      h('frage', 'Was passiert eigentlich bei einem Powder-Brows-Termin?', 'Was passiert _im Termin?_'),
    ],
    points: [
      'Wir sprechen über dein Zielbild: Form, Farbe, Intensität.',
      'Dann zeichne ich die Brauen vor – passend zu deinem Gesicht.',
      'Ich fange erst an, wenn du sagst: „Ja, genau so.“',
      'Danach bekommst du eine Anleitung für die Nachpflege mit nach Hause.',
    ],
    close: 'Wenn du Fragen hast, schreib mir einfach per WhatsApp.',
    caption: 'Dein erster Powder-Brows-Termin in meinem Homestudio in Meckelfeld / Seevetal – so läuft er ab. Keine Überraschungen, du entscheidest bei jedem Schritt mit.',
    tip: 'Im Studio filmen, die Liege im Hintergrund – so sieht man gleich, wo der Termin stattfindet.',
  },
  {
    id: 'b-niemals', big: 'NIEMALS', t: 'powder-brows', format: 'Persönlich', title: 'Was ich nie mache',
    hooks: [
      h('ehrlich', 'Eine Sache mache ich bei Augenbrauen nie.', 'Das mache ich _nie._'),
      h('warnung', 'Wenn deine Artistin einfach losstechen will – stopp.', 'Einfach losstechen? _Stopp._'),
      h('frage', 'Weißt du, wann ich bei Augenbrauen anfange? Erst nach einem Satz von dir.', 'Erst nach _diesem Satz._'),
    ],
    points: [
      'Ich fange nie an, bevor du die Vorzeichnung gesehen hast.',
      'Du schaust in den Spiegel, wir korrigieren, bis es passt.',
      'Erst wenn du sagst „Ja, genau so“, geht es los.',
    ],
    close: 'Es sind deine Brauen – du entscheidest.',
    caption: 'Bei Powder Brows in meinem Studio in Seevetal starte ich erst, wenn du „Ja, genau so“ sagst. Deine Brauen, deine Entscheidung.',
    tip: 'Erste Sekunde direkt in die Linse schauen, kurze Pause nach dem ersten Satz – macht neugierig.',
  },
  {
    id: 'b-permanent', big: 'FÜR IMMER?', t: 'powder-brows', format: 'Mythos', title: 'Mythos: Permanent heißt für immer',
    hooks: [
      h('frage', 'Permanent Make-up hält für immer? Nein – und das ist auch gut so.', 'Permanent = _für immer?_'),
      h('warnung', 'Der größte Irrtum über Permanent Make-up.', 'Der größte _Irrtum_'),
      h('ehrlich', 'Ehrlich gesagt: Permanent Make-up ist gar nicht für immer.', 'Gar nicht _für immer._'),
    ],
    points: [
      'Das Pigment verblasst mit der Zeit langsam.',
      'Bei Powder Brows sind es meist zwei bis fünf Jahre – je nach Haut, Pflege und Sonne.',
      'Eine Auffrischung ist oft nach zwölf bis vierundzwanzig Monaten sinnvoll.',
    ],
    close: 'So kann sich deine Form mit dir verändern.',
    caption: 'Hält Permanent Make-up für immer? Ehrliche Antwort aus meinem PMU-Studio in Seevetal bei Hamburg.',
    tip: 'Mit Kopfschütteln beim „Nein“ starten – ein klares Signal im ersten Moment.',
  },
  {
    id: 'b-nachpflege', big: '10 TAGE', t: 'powder-brows', format: 'Tipps', title: 'Die ersten 10 Tage',
    hooks: [
      h('warnung', 'Diese drei Dinge bitte nicht machen, wenn du frische Powder Brows hast.', 'Frische Brauen? _Das jetzt nicht._'),
      h('direkt', 'Wenn du gerade Powder Brows bekommen hast, speicher dir das.', 'Neue Brauen? _Speichern._'),
      h('liste', 'Drei Regeln für die ersten zehn Tage nach Powder Brows.', '3 Regeln für _10 Tage_'),
    ],
    points: [
      'Keine Sauna, kein Solarium, keine pralle Sonne.',
      'Starkes Schwitzen vermeiden – also Sport erst mal ruhig angehen.',
      'Kruste nicht entfernen, auch wenn es juckt.',
    ],
    close: 'Die ausführliche Anleitung bekommst du bei mir schriftlich mit.',
    caption: 'Powder Brows Nachpflege: das solltest du in den ersten Tagen meiden. Speicher dir das – Tipps aus meinem Studio in Meckelfeld / Seevetal.',
    tip: 'Bei jedem Punkt eine kurze Handbewegung („nein“) – wirkt lebendig, ohne Schnitt.',
  },
  {
    id: 'b-fehler', big: 'FEHLER', t: 'powder-brows', format: 'Tipps', title: 'Der häufigste Fehler danach',
    hooks: [
      h('warnung', 'Der häufigste Fehler nach Powder Brows – er passiert öfter, als du denkst.', 'Der häufigste _Fehler_'),
      h('frage', 'Weißt du, was deinen Brauen in der Heilung am meisten schadet?', 'Was schadet _am meisten?_'),
      h('direkt', 'Wenn es an deinen frischen Brauen juckt – bitte hör zu.', 'Es juckt? _Hör kurz zu._'),
    ],
    points: [
      'In der Heilung bildet sich eine leichte Kruste – und die juckt.',
      'Viele kratzen oder ziehen sie ab. Dann kann an der Stelle Farbe fehlen.',
      'Also: Finger weg und die Kruste von allein abfallen lassen.',
    ],
    close: 'Und wenn du unsicher bist: Schreib mir einfach.',
    caption: 'Der häufigste Fehler nach Powder Brows: die Kruste. Was du stattdessen machst – Tipp aus meinem Studio in Seevetal bei Hamburg.',
    tip: 'Beim Wort „Finger weg“ die Hände demonstrativ wegnehmen – kleine Geste, großer Effekt.',
  },
  {
    id: 'b-geeignet', big: 'EHRLICH', t: 'powder-brows', format: 'Ehrlich', title: 'Für wen es nicht passt',
    hooks: [
      h('ehrlich', 'Powder Brows sind nicht für jede – und das sage ich dir ehrlich.', 'Nicht für _jede_ – ehrlich'),
      h('warnung', 'In diesen drei Fällen mache ich keine Powder Brows sofort.', 'In diesen Fällen: _erst reden._'),
      h('frage', 'Darf eigentlich jede Powder Brows machen? Nicht ganz.', 'Darf das _jede?_'),
    ],
    points: [
      'Bei akuten Hautentzündungen im Brauenbereich behandle ich nicht.',
      'Bei bestimmten Autoimmunerkrankungen klären wir das vorher ab.',
      'In der Schwangerschaft und Stillzeit sprechen wir vorher darüber.',
    ],
    close: 'Lieber ehrlich in der Beratung, als hinterher enttäuscht.',
    caption: 'Ehrlich gesagt: Powder Brows passen nicht für jede. Das kläre ich in der Beratung in Seevetal immer vorab mit dir.',
    tip: 'Ruhiger Ton, eher leise sprechen – Ehrlichkeit wirkt hier stärker als Begeisterung.',
  },
  {
    id: 'b-natuerlich', big: 'NATÜRLICH?', t: 'powder-brows', format: 'Frage', title: 'Sehen sie künstlich aus?',
    hooks: [
      h('frage', 'Sehen Powder Brows künstlich aus? Die Frage höre ich ständig.', 'Sieht das _künstlich_ aus?'),
      h('direkt', 'Wenn du Angst vor „gemalten“ Brauen hast – das hier ist für dich.', 'Angst vor _gemalten Brauen?_'),
      h('ehrlich', 'Ob Powder Brows natürlich aussehen, entscheidest du mit.', 'Natürlich? _Du entscheidest._'),
    ],
    points: [
      'Die Intensität bestimmst du mit – von ganz soft bis definierter.',
      'Die Form richte ich nach deinem Gesicht aus, nicht nach einer Schablone.',
      'Frisch gestochen wirkt alles kräftiger – abgeheilt wird es weicher.',
    ],
    close: 'Schau dir gern die Ergebnisse auf meiner Buchungsseite an – Link in der Bio.',
    caption: 'Sehen Powder Brows künstlich aus? Meine ehrliche Antwort – aus meinem Homestudio in Meckelfeld / Seevetal.',
    tip: 'Danach in der Instagram-App 2 Sekunden Ergebnisfoto anhängen (nur Fotos mit Einwilligung).',
  },
  {
    id: 'b-frisch-abgeheilt', big: 'ABGEHEILT', t: 'powder-brows', format: 'Vorher/Nachher', title: 'Frisch vs. abgeheilt',
    hooks: [
      h('frage', 'So sehen Powder Brows direkt danach aus – und so nach vier Wochen.', 'Frisch vs. _abgeheilt_'),
      h('ehrlich', 'Das zeigt dir kaum jemand: das abgeheilte Ergebnis.', 'Das zeigt _kaum jemand_'),
      h('direkt', 'Wenn du wissen willst, wie Powder Brows wirklich verheilen – schau bis zum Ende.', 'So verheilen sie _wirklich_'),
    ],
    points: [
      'Hier siehst du die Brauen direkt nach der Behandlung – kräftiger, dunkler.',
      'Und hier abgeheilt: weicher, pudriger, heller.',
      'Genau deshalb plane ich die Farbe am Anfang etwas kräftiger ein.',
    ],
    close: 'Mehr echte Ergebnisse findest du auf meiner Buchungsseite – Link in der Bio.',
    caption: 'Powder Brows frisch vs. abgeheilt – echte Ergebnisse aus meinem Studio in Meckelfeld / Seevetal (mit Einwilligung der Kundin).',
    tip: 'Halte beide Fotos nacheinander aufs Handy-Display in die Kamera – nur Kundinnen mit Einwilligung, nur echte, unbearbeitete Fotos.',
  },
  {
    id: 'b-farbe', big: 'FARBE', t: 'powder-brows', format: 'Behind the scenes', title: 'Wie ich deine Farbe wähle',
    hooks: [
      h('frage', 'Wie finde ich eigentlich die richtige Brauenfarbe für dich?', 'Welche Farbe _passt zu dir?_'),
      h('direkt', 'Wenn du Angst hast, dass die Farbe nicht passt – so wähle ich sie aus.', 'Passt die _Farbe?_'),
      h('liste', 'Drei Dinge, nach denen ich deine Brauenfarbe auswähle.', '3 Dinge für _deine Farbe_'),
    ],
    points: [
      'Ich schaue mir deine Haarfarbe und deinen Hautton an.',
      'Dann sprechen wir über deinen Wunsch: eher soft oder eher definiert.',
      'Die Farbe stimmen wir gemeinsam ab – bevor es losgeht.',
    ],
    close: 'So bekommst du Brauen, die zu dir passen.',
    caption: 'Wie ich die Farbe für deine Powder Brows auswähle – ein Blick hinter die Kulissen in meinem Studio in Seevetal bei Hamburg.',
    tip: 'Pigmentfläschchen und Farbmuster neben dem Gesicht in die Kamera halten.',
  },
  {
    id: 'b-mapping', big: 'FORM', t: 'powder-brows', format: 'Erklärt', title: 'Warum ich vorzeichne',
    hooks: [
      h('frage', 'Warum ich deine Brauen vorzeichne, bevor ich irgendwas mache.', 'Warum ich _vorzeichne_'),
      h('warnung', 'Brauen ohne Vorzeichnung? Würde ich nie machen.', 'Ohne Vorzeichnung? _Nie._'),
      h('direkt', 'Wenn deine Brauen ungleich sind – genau dafür gibt es die Vorzeichnung.', 'Ungleiche Brauen? _Normal._'),
    ],
    points: [
      'Kaum ein Gesicht ist ganz symmetrisch – das ist völlig normal.',
      'Mit der Vorzeichnung finde ich eine Form, die zu deinen Proportionen passt.',
      'Du schaust in den Spiegel und entscheidest mit, bis es passt.',
    ],
    close: 'Erst dann geht es los.',
    caption: 'Brow-Mapping: warum ich deine Brauen vor Powder Brows vorzeichne. Aus meinem Homestudio in Meckelfeld / Seevetal.',
    tip: 'Mit einem Vorzeichenstift oder Maßband in der Hand sprechen – zeigt sofort, worum es geht.',
  },
  {
    id: 'l-lippenstift', big: 'LIP BLUSH', t: 'lip-blush', format: 'Erklärt', title: 'Lip Blush ist kein Lippenstift',
    hooks: [
      h('ehrlich', 'Lip Blush ist nicht dasselbe wie ein Lippenstift – das ist der Unterschied.', 'Lip Blush ≠ _Lippenstift_'),
      h('frage', 'Sieht Lip Blush aus wie Lippenstift? Nein – und genau darum geht es.', 'Wie Lippenstift? _Nein._'),
      h('direkt', 'Wenn du jeden Tag Lippenstift nachziehst, hör kurz zu.', 'Immer Lippenstift _nachziehen?_'),
    ],
    points: [
      'Das Ziel ist ein Aquarell-Finish, kein deckender Lippenstift-Look.',
      'Blasse Bereiche werden ausgeglichen, die Kontur wirkt optisch klarer.',
      'Direkt danach ist die Farbe intensiver – abgeheilt wirkt sie weicher.',
    ],
    close: 'Welche Farbe zu dir passt, finden wir gemeinsam in der Beratung.',
    caption: 'Lip Blush in Seevetal bei Hamburg: Aquarell-Finish statt Lippenstift-Look. So funktioniert es.',
    tip: 'Dabei dezent auf die eigenen Lippen zeigen – Zuschauerinnen schauen automatisch hin.',
  },
  {
    id: 'l-heilung', big: 'GEDULD', t: 'lip-blush', format: 'Wissen', title: 'Lip Blush Heilung',
    hooks: [
      h('direkt', 'Deine Lippen nach Lip Blush – das passiert in den ersten Wochen.', 'Lip Blush _Heilung_'),
      h('warnung', 'Bewerte deinen Lip Blush bitte nicht nach drei Tagen.', 'Nicht nach _3 Tagen_ bewerten'),
      h('frage', 'Warum wirken Lippen nach Lip Blush erst kräftig und dann heller?', 'Erst kräftig, _dann hell?_'),
    ],
    points: [
      'Direkt danach ist die Farbe deutlich kräftiger.',
      'In der Heilung kann sie zwischendurch heller wirken – das gehört dazu.',
      'Nach ungefähr sechs Wochen schauen wir uns bei der Nachbehandlung das Ergebnis gemeinsam an.',
    ],
    close: 'Also: Geduld haben.',
    caption: 'Lip Blush Heilung: was in den ersten Wochen normal ist. Häufige Frage aus meinem Studio in Meckelfeld / Seevetal.',
    tip: 'Wenn du ein Direkt-danach-Foto mit Einwilligung hast: kurz in die Kamera halten.',
  },
  {
    id: 'l-fuerwen', big: 'FÜR DICH?', t: 'lip-blush', format: 'Frage', title: 'Für wen ist Lip Blush?',
    hooks: [
      h('frage', 'Für wen ist Lip Blush eigentlich gemacht?', 'Lip Blush – _für wen?_'),
      h('direkt', 'Wenn deine Lippen eher blass sind, ist das hier für dich.', 'Blasse Lippen? _Für dich._'),
      h('liste', 'Drei Zeichen, dass Lip Blush zu dir passen könnte.', '3 Zeichen für _Lip Blush_'),
    ],
    points: [
      'Wenn deine Lippen eher blass wirken.',
      'Wenn die Kontur ungleichmäßig ist oder verschwimmt.',
      'Wenn du morgens einfach frischer aussehen willst – ohne nachzumalen.',
    ],
    close: 'Wenn du dich wiedererkennst: Termine findest du über den Link in meiner Bio.',
    caption: 'Für wen ist Lip Blush? Drei typische Gründe aus meinen Beratungen in Seevetal bei Hamburg-Harburg.',
    tip: 'Bei jedem Punkt einen Finger heben – sorgt für Struktur ohne Schnitte.',
  },
  {
    id: 'l-farbe', big: 'FARBE', t: 'lip-blush', format: 'Frage', title: 'Welche Lippenfarbe passt?',
    hooks: [
      h('frage', 'Welche Lip-Blush-Farbe passt eigentlich zu dir?', 'Welche Farbe _passt zu dir?_'),
      h('warnung', 'Such dir deine Lip-Blush-Farbe nicht nach einem Filter aus.', 'Nicht nach _Filter_ wählen'),
      h('direkt', 'Wenn du Angst vor zu knalligen Lippen hast – hör kurz zu.', 'Angst vor _Knallfarbe?_'),
    ],
    points: [
      'Lip Blush soll deine Lippen frischer wirken lassen – nicht verkleiden.',
      'Wir schauen uns deinen Hautton und deine natürliche Lippenfarbe an.',
      'Und dann entscheidest du, wie kräftig es werden soll.',
    ],
    close: 'Den Farbton stimmen wir gemeinsam ab, bevor es losgeht.',
    caption: 'Welche Farbe passt bei Lip Blush zu dir? So finden wir sie gemeinsam – in meinem Studio in Meckelfeld / Seevetal.',
    tip: 'Farbmuster oder Pigmente neben die Lippen halten – sofort klar, worum es geht.',
  },
  {
    id: 's-homestudio', big: 'HOMESTUDIO', t: 'studio', format: 'Persönlich', title: 'Warum ein Homestudio?',
    hooks: [
      h('ehrlich', 'Warum ich in einem Homestudio arbeite – und kein großes Studio habe.', 'Warum ein _Homestudio?_'),
      h('direkt', 'Wenn du dich in großen Studios unwohl fühlst – das hier ist für dich.', 'Kein Trubel. _Nur du._'),
      h('frage', 'Wie sieht eigentlich ein PMU-Termin bei mir zuhause aus?', 'Komm mit _ins Studio_'),
    ],
    points: [
      'Bei mir bist du allein im Termin. Kein Wartezimmer, kein Trubel.',
      'Ich nehme mir Zeit für Beratung und Vorzeichnung.',
      'Du findest mich in Meckelfeld / Seevetal – aus Hamburg-Harburg gut erreichbar.',
    ],
    close: 'Komm vorbei und schau es dir an.',
    caption: 'Mein Homestudio in Meckelfeld / Seevetal: ruhig, persönlich, nur du und ich. Gut erreichbar aus Hamburg-Harburg und dem Landkreis Harburg.',
    tip: 'Langsam durchs Studio gehen und dabei sprechen (Handy auf Augenhöhe, mit beiden Händen).',
  },
  {
    id: 's-vorstellung', big: 'NIKITA', t: 'studio', format: 'Persönlich', title: 'Wer ist Nikita?',
    hooks: [
      h('direkt', 'Kurz zu mir, falls du neu hier bist.', 'Hi, ich bin _Nikita_'),
      h('liste', 'Drei Dinge über mich, bevor du einen Termin buchst.', '3 Dinge _über mich_'),
      h('frage', 'Wer sticht hier eigentlich deine Brauen?', 'Wer sticht _deine Brauen?_'),
    ],
    points: [
      'Ich bin Nikita, zertifizierte Permanent-Make-up-Artistin.',
      'Seit über fünf Jahren arbeite ich in der Beauty-Branche.',
      'Mein Schwerpunkt: Powder Brows und Lip Blush – natürlich und passend zu dir.',
    ],
    close: 'Folg mir, wenn du mehr Ergebnisse und Tipps sehen möchtest.',
    caption: 'Hi, ich bin Nikita von NMY Cosmetics – Permanent Make-up in Meckelfeld / Seevetal bei Hamburg. Schön, dass du hier bist.',
    tip: 'Lächeln vor dem ersten Wort, dann sofort losreden – kein „Hallo erstmal“-Vorlauf.',
  },
  {
    id: 's-hygiene', big: 'HYGIENE', t: 'studio', format: 'Vertrauen', title: 'So arbeite ich hygienisch',
    hooks: [
      h('warnung', 'Darauf solltest du bei jedem PMU-Termin achten.', 'Darauf _achten!_'),
      h('ehrlich', 'So hygienisch läuft dein Termin bei mir ab.', 'Hygiene, die _du siehst_'),
      h('liste', 'Drei Hygiene-Regeln, die bei mir immer gelten.', '3 Regeln, _immer._'),
    ],
    points: [
      'Einweg-Nadelmodule – jedes nur für dich.',
      'Einweg-Pigmentcups, Handschuhe und Mundschutz.',
      'Und alles wird vorher desinfiziert.',
    ],
    close: 'Frag ruhig nach – überall, wo du einen Termin machst.',
    caption: 'Hygiene bei Permanent Make-up: so arbeite ich in meinem Studio in Seevetal. Darauf solltest du bei jedem Studio achten.',
    tip: 'Beim Sprechen ein verpacktes Nadelmodul und einen Pigmentcup in die Kamera halten.',
  },
  {
    id: 's-schmerz', big: 'SCHMERZ?', t: 'studio', format: 'Frage', title: 'Tut das weh?',
    hooks: [
      h('frage', 'Die häufigste Frage vor dem ersten Termin: Tut das weh?', 'Tut das _weh?_'),
      h('ehrlich', 'Ich sag dir ehrlich, wie sich Permanent Make-up anfühlt.', 'Ehrlich: _Wie fühlt es sich an?_'),
      h('direkt', 'Wenn dich nur die Angst vor Schmerzen abhält – hör zu.', 'Nur die Angst _hält dich ab?_'),
    ],
    points: [
      'Ehrlich: Das empfindet jede anders.',
      'Wir machen Pausen, wann immer du möchtest.',
      'Du kannst mir jederzeit Bescheid sagen – du bestimmst das Tempo.',
    ],
    close: 'Schreib mir gern, wenn du noch unsicher bist.',
    caption: 'Tut Permanent Make-up weh? Meine ehrliche Antwort aus dem Studio in Meckelfeld / Seevetal.',
    tip: 'Ehrlich und entspannt bleiben – keine Versprechen wie „schmerzfrei“, das wäre rechtlich heikel.',
  },
  {
    id: 's-gefallen', big: 'SORGE?', t: 'studio', format: 'Frage', title: 'Was, wenn es mir nicht gefällt?',
    hooks: [
      h('frage', 'Was, wenn mir meine Brauen danach nicht gefallen?', 'Und wenn es _nicht gefällt?_'),
      h('direkt', 'Wenn du dich wegen dieser einen Sorge nicht traust – hör zu.', 'Du traust dich _nicht?_'),
      h('ehrlich', 'Die Sorge höre ich fast in jeder Beratung.', 'Die Sorge _kenne ich._'),
    ],
    points: [
      'Deshalb zeichne ich alles vorher vor – du siehst die Form, bevor es losgeht.',
      'Ich fange erst an, wenn du sagst „Ja, genau so“.',
      'Und nach ungefähr sechs Wochen gibt es die Nachbehandlung – da schauen wir uns alles noch mal gemeinsam an.',
    ],
    close: 'Du entscheidest bei jedem Schritt mit.',
    caption: 'Was, wenn mir mein Permanent Make-up nicht gefällt? So nehme ich dir die Sorge – in meinem Studio in Meckelfeld / Seevetal.',
    tip: 'Sanft und beruhigend sprechen, kleine Pause nach der Frage.',
  },
  {
    id: 's-auffrischen', big: 'AUFFRISCHEN', t: 'powder-brows', format: 'Frage', title: 'Altes PMU auffrischen?',
    hooks: [
      h('direkt', 'Du hast schon Permanent Make-up von früher? Dann hör kurz zu.', 'Altes PMU? _Hör zu._'),
      h('frage', 'Kann man altes Permanent Make-up einfach auffrischen?', 'Altes PMU _auffrischen?_'),
      h('ehrlich', 'Nicht jedes alte Permanent Make-up kann man einfach auffrischen.', 'Nicht immer. _Ehrlich._'),
    ],
    points: [
      'Eine Auffrischung bestehender Pigmentierungen ist oft möglich.',
      'Das entscheide ich aber erst, wenn ich deine Brauen gesehen habe.',
      'Wenn es nicht sinnvoll ist, sage ich dir das ehrlich.',
    ],
    close: 'Schick mir gern vorab ein Foto per WhatsApp.',
    caption: 'Altes Permanent Make-up auffrischen? Nach einer ehrlichen Beratung in meinem Studio in Seevetal bei Hamburg.',
    tip: 'Hier funktioniert ein ruhiger, beratender Ton am besten – wie im echten Gespräch.',
  },
  {
    id: 'w-lashlift', big: 'LASHLIFT', t: 'lashlifting', format: 'Erklärt', title: 'Lashlifting in 20 Sekunden',
    hooks: [
      h('liste', 'Lashlifting in zwanzig Sekunden erklärt.', 'Lashlifting in _20 Sek._'),
      h('direkt', 'Wenn deine Wimpern gerade nach vorn wachsen – das hier ist für dich.', 'Gerade Wimpern? _Für dich._'),
      h('frage', 'Schwung ohne Extensions – geht das?', 'Ohne _Extensions?_'),
    ],
    points: [
      'Deine eigenen Wimpern bekommen einen natürlichen Schwung – ohne Extensions.',
      'Der Termin dauert ungefähr fünfzig bis sechzig Minuten, optional mit Färben.',
      'Der Schwung hält meist vier bis sechs Wochen – je nach Wimpernzyklus.',
    ],
    close: 'Termine findest du über den Link in meiner Bio.',
    caption: 'Lashlifting in Seevetal bei Hamburg: Schwung für deine Naturwimpern – kurz erklärt.',
    tip: 'Kamera auf Augenhöhe und nah ran – deine eigenen Wimpern sind das beste Beispiel.',
  },
];

const TOPIC_TAGS = { studio: 'powder-brows' };

/** Protokoll: welcher Hook-Typ wurde für welche Aktion gewählt (für die Auswertung) */
export async function logTalk(env, entry) {
  let log = []; try { log = JSON.parse(await getSetting(env, 'talk_hook_log', '[]')); } catch { log = []; }
  log.push({ ...entry, at: new Date().toISOString() });
  await setSetting(env, 'talk_hook_log', JSON.stringify(log.slice(-200)));
}

/** Welcher Hook-Typ bringt bei Nikitas Publikum am meisten? (Reichweite + Speichern/Teilen der veröffentlichten Reels) */
export async function hookStats(env) {
  let log = []; try { log = JSON.parse(await getSetting(env, 'talk_hook_log', '[]')); } catch { log = []; }
  const ids = [...new Set(log.map(l => l.aktion).filter(Boolean))].slice(-100);
  const per = {};
  if (ids.length) {
    const { results } = await env.DB.prepare(`SELECT p.aktion_id, m.reach, m.saved, m.shares FROM posts p JOIN ig_media m ON m.id = p.ig_media_id
      WHERE p.aktion_id IN (${ids.map(() => '?').join(',')}) AND m.reach IS NOT NULL`).bind(...ids).all();
    for (const r of results) {
      const type = log.find(l => l.aktion === r.aktion_id)?.hook; if (!HOOK_TYPES[type]) continue;
      (per[type] ||= []).push((r.reach || 0) + (r.saved || 0) * 3 + (r.shares || 0) * 4);
    }
  }
  const stats = Object.fromEntries(Object.entries(per).map(([k, v]) => [k, { n: v.length, avg: Math.round(v.reduce((a, b) => a + b, 0) / v.length) }]));
  // Mit Daten (mind. 2 Reels je Typ) zählt der Schnitt, sonst die Startreihenfolge
  const rank = [...START_RANK].sort((a, b) => {
    const sa = stats[a]?.n >= 2 ? stats[a].avg : -1, sb = stats[b]?.n >= 2 ? stats[b].avg : -1;
    return sa !== sb ? sb - sa : START_RANK.indexOf(a) - START_RANK.indexOf(b);
  });
  return { stats, rank, learned: Object.values(stats).filter(s => s.n >= 2).length >= 2 };
}

/** Liste für die App: noch nicht gefilmte zuerst (gemischt), gefilmte hinten; Hooks nach Empfehlung sortiert */
export function talkReelList(done = [], hs = { rank: START_RANK, stats: {}, learned: false }) {
  const mix = list => list.map(r => [Math.random(), r]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const open = TALK_REELS.filter(r => !done.includes(r.id)), old = TALK_REELS.filter(r => done.includes(r.id));
  return [...mix(open), ...old].map(r => {
    const hooks = [...r.hooks].sort((a, b) => hs.rank.indexOf(a.type) - hs.rank.indexOf(b.type))
      .map((x, i) => ({ ...x, label: HOOK_TYPES[x.type], best: i === 0, avg: hs.stats[x.type]?.n >= 2 ? hs.stats[x.type].avg : null }));
    return {
      ...r, hooks,
      treatment: TREATMENTS[r.t]?.label || 'Homestudio',
      done: done.includes(r.id),
      fullCaption: `${r.caption}\n\n${CTA_TEXT}\n\n${hashtags(TOPIC_TAGS[r.t] || r.t)}`,
    };
  });
}
