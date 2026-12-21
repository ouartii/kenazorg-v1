// Zoekt in alle tekst van de website (kb.json, gemaakt bij de build) plus de vaste chatbot-onderwerpen.
// Werkt zonder AI: wordt gebruikt in de preview en wanneer er (nog) geen AI-sleutel is ingesteld.
import { TOPICS, type ChatAction, type ChatLink, type Topic } from "../content/chatbot";
import type { KbChunk } from "./knowledge";
import { asset } from "./asset";

export type KbDoc =
  | { kind: "topic"; id: string; label: string; topic: Topic }
  | { kind: "chunk"; id: string; label: string; chunk: KbChunk };
export type KbHit = { doc: KbDoc; score: number; coverage: number };
export type KbAnswer = { text: string; links: ChatLink[]; actions: ChatAction[] };

type Indexed = { doc: KbDoc; tf: Map<string, number>; len: number; boost: number };
export type KbIndex = { docs: Indexed[]; df: Map<string, number>; avgLen: number; vocab: string[] };

// ---------- Tekst normaliseren ----------
const STOP = new Set(
  (
    "de het een en of in op aan van voor met te bij is zijn was ben bent wordt worden word kan kunnen kun mag mogen moet moeten " +
    "wil wilt willen zou zouden ik je jij jou jullie u uw we wij mijn mij me ons onze die dat deze dit er hier daar wat wie hoe " +
    "waar wanneer waarom welke welk hebben heb hebt heeft had ook nog al niet geen wel als dan om tot naar uit over door zo zoals " +
    "maar want dus even graag alstublieft aub iets meer veel vraag vragen weten zeggen vertellen informatie info hoi hallo hey hi dag " +
    "terecht nemen iemand krijg krijgen ga gaat gaan zit precies eigenlijk vinden vind staan staat lezen " +
    "kena kenazorg zorg the a an and or of to for with is are do does you your we our what who how where when why which can i my me " +
    "it this that there please about tell know"
  ).split(" "),
);

// Zinsdelen die als één begrip tellen.
const PHRASES: [RegExp, string][] = [
  [/\bvoor wie\b/g, " doelgroep "],
  [/\bniet (helpen|aannemen|geschikt|toegelaten|opnemen|begeleiden)\b|\bniet (bij jullie )?terecht\b/g, " uitsluit "],
  [/\b24 (uur|7)( per dag)?\b|\bdag en nacht\b/g, " 247 "],
  [/\bwaar (zit|zitten|zijn|is|staat)\b|\bgevestigd\b|\bvestiging\b|\blocatie\b|\broute\b/g, " adres "],
  [/\bhoe laat\b|\bopeningstijd\w*|\bkantoortijd\w*|\bopen\b|\bbereikbaar\w*/g, " bereikbaar "],
  [/\bhoe oud\b|\bwelke leeftijd\b|\bvanaf welke\b|\btot welke\b/g, " leeftijd "],
  [/\b(wat|hoeveel) kost\w*/g, " kosten "],
  [/\bhoe lang\b|\bduur(t|de|den)?\b/g, " duur "],
  [/\bniet (meer )?thuis\b|\bterug naar huis\b|\bterugkeer\b/g, " terugkeer "],
  [/\braad van toezicht\b/g, " toezicht "],
];

// Woorden met (ongeveer) dezelfde betekenis, ook een paar Engelse.
const SYN: Record<string, string> = {};
const syn = (to: string, words: string) => words.split(" ").forEach((w) => (SYN[w] = to));
syn("aanbod", "aanbod biedt bieden aanbieden aangeboden bied aanbiedt diensten dienst hulpaanbod offer offers services service doen doet");
syn("hulp", "hulp help helpen hulpverlening support");
syn("meid", "meisje meisjes meiden meid girl girls dochter dochters");
syn("jongen", "jongen jongens boy boys");
syn("wonen", "wonen woning woonplek woongroep woonvorm housing living");
syn("aanmeld", "meld meldt melden aanmelden aanmelding aanmeldingen aanmeld inschrijven inschrijving apply registreren register intake plaatsing plaatsen aanmeldformulier");
syn("klacht", "klacht klachten complaint complaints ontevreden klagen klachtenprocedure");
syn("vacature", "vacature vacatures baan banen job jobs werken werk solliciteren sollicitatie solliciteer vacancy vacancies career");
syn("leeftijd", "leeftijd oud age jaar");
syn("telefoon", "telefoon bellen bel telefoonnummer nummer phone call");
syn("mail", "mail email mailen mailadres emailadres");
syn("kosten", "kosten kost prijs prijzen betalen betaal tarief tarieven vergoeding vergoed geld cost costs price");
syn("crisis", "crisis spoed noodopvang acuut urgent");
syn("nood", "nood noodnummer noodgeval noodgevallen noodsituatie emergency");
syn("indicatie", "indicatie beschikking verwijsbrief zorgindicatie");
syn("ouder", "ouder ouders moeder vader papa mama parent parents opvoeder opvoeders");
syn("professional", "professional professionals verwijzer verwijzers hulpverlener hulpverleners");
syn("privacy", "privacy gegevens persoonsgegevens avg gdpr data");
syn("olifant", "olifant olifanten elephant logo");
syn("betekenis", "betekenis betekent naam name meaning");
syn("uitsluit", "uitsluiten uitsluiting uitsluitingscriteria criteria uitgesloten");
syn("verslaving", "verslaving verslaafd drugs alcohol");
syn("adres", "adres address kantoor");
syn("certificering", "certificering keurmerk keurmerken iso gecertificeerd certificaat certificaten");
syn("salaris", "salaris loon salary verdienen verdien verdient");
syn("stage", "stage stagiair stageplek internship");
syn("ambulant", "ambulant ambulante thuisbegeleiding");
syn("chat", "chat chatbot chatten assistent");

export function normalize(s: string): string {
  let t = s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’'`]/g, "")
    .replace(/[^a-z0-9]+/g, " ");
  for (const [re, to] of PHRASES) t = t.replace(re, to);
  return t;
}

function stem(w: string): string {
  if (SYN[w]) return SYN[w];
  let s = w;
  if (s.length > 5 && s.endsWith("en")) s = s.slice(0, -2);
  else if (s.length > 5 && s.endsWith("e")) s = s.slice(0, -1);
  else if (s.length > 4 && s.endsWith("s") && !s.endsWith("ss")) s = s.slice(0, -1);
  else if (s.length > 4 && s.endsWith("dt")) s = s.slice(0, -1);
  return SYN[s] ?? s;
}

export function tokens(s: string): string[] {
  return normalize(s)
    .split(" ")
    .filter((w) => w && !STOP.has(w) && (w.length > 1 || /\d/.test(w)))
    .map(stem);
}

// ---------- Index ----------
function addTf(tf: Map<string, number>, text: string, weight: number) {
  let n = 0;
  for (const t of tokens(text)) {
    tf.set(t, (tf.get(t) ?? 0) + weight);
    n += weight;
  }
  return n;
}

export function buildIndex(chunks: KbChunk[]): KbIndex {
  const docs: Indexed[] = [];
  for (const topic of TOPICS) {
    const tf = new Map<string, number>();
    const len = addTf(tf, `${topic.label} ${topic.keys.join(" ")}`, 3) + addTf(tf, topic.text, 1);
    docs.push({ doc: { kind: "topic", id: `t:${topic.id}`, label: topic.label, topic }, tf, len, boost: 1.25 });
  }
  chunks.forEach((c, i) => {
    const tf = new Map<string, number>();
    let len = addTf(tf, c.h, 3) + addTf(tf, c.p, 1) + addTf(tf, c.t, 1);
    if (c.q) len += addTf(tf, c.q, 3);
    docs.push({ doc: { kind: "chunk", id: `c:${i}`, label: c.q ?? c.h, chunk: c }, tf, len, boost: c.q ? 1.1 : 1 });
  });
  const df = new Map<string, number>();
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  const avgLen = docs.reduce((n, d) => n + d.len, 0) / Math.max(1, docs.length);
  return { docs, df, avgLen, vocab: [...df.keys()] };
}

// Een woord uit de vraag mag ook deels overeenkomen (samenstellingen: "opvang" ↔ "crisisopvang").
function expand(index: KbIndex, q: string): [string, number][] {
  const out: [string, number][] = [];
  for (const v of index.vocab) {
    if (v === q) out.push([v, 1]);
    else if (q.length >= 5 && v.length >= 5 && (v.startsWith(q) || q.startsWith(v))) out.push([v, 0.8]);
    else if (q.length >= 6 && v.includes(q)) out.push([v, 0.6]);
  }
  return out;
}

export function search(index: KbIndex, question: string, limit = 5): KbHit[] {
  const qs = [...new Set(tokens(question))];
  if (!qs.length) return [];
  const N = index.docs.length;
  const k1 = 1.2;
  const b = 0.6;
  const exp = qs.map((q) => expand(index, q));
  const hits: KbHit[] = [];
  for (const d of index.docs) {
    let sum = 0;
    let matched = 0;
    exp.forEach((list) => {
      let best = 0;
      for (const [term, w] of list) {
        const f = d.tf.get(term);
        if (!f) continue;
        const df = index.df.get(term) ?? 1;
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        const part = (w * idf * (f * (k1 + 1))) / (f + k1 * (1 - b + (b * d.len) / index.avgLen));
        if (part > best) best = part;
      }
      if (best > 0) matched++;
      sum += best;
    });
    if (!matched) continue;
    const coverage = matched / qs.length;
    hits.push({ doc: d.doc, score: sum * (0.4 + 0.6 * coverage) * d.boost, coverage });
  }
  return hits.sort((x, y) => y.score - x.score).slice(0, limit);
}

// ---------- Antwoord samenstellen ----------
const PAGE_LABEL: Record<string, string> = {
  "/": "Veelgestelde vragen",
  "/aanbod/": "Ons aanbod",
  "/ambulante-begeleiding/": "Ambulante begeleiding",
  "/crisis-opvang/": "Crisisopvang",
  "/begeleid-wonen/": "Begeleid wonen",
  "/overons/": "Over ons",
  "/voor-ouders/": "Hulpvragers",
  "/contact/": "Contact",
  "/aanmelden/": "Aanmelden",
  "/aanmelden-vooroverleg/": "Vooroverleg aanvragen",
  "/aanmeldformulier/": "Aanmeldformulier",
  "/klachtenprocedure/": "Klachtenprocedure",
  "/uitsluitingscriteria/": "Uitsluitingscriteria",
  "/privacy-verklaring/": "Privacyverklaring",
  "/vacatures/": "Vacatures",
};
const ZORG_PAGES = ["/aanbod/", "/ambulante-begeleiding/", "/crisis-opvang/", "/begeleid-wonen/", "/aanmelden/", "/voor-ouders/"];
const MAX = 420;

const sentences = (t: string) => t.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [t];

function excerpt(text: string, question: string): string {
  if (text.length <= MAX) return text;
  const qs = new Set(tokens(question));
  const list = sentences(text);
  let bestI = 0;
  let bestS = -1;
  list.forEach((s, i) => {
    const sc = tokens(s).filter((t) => qs.has(t)).length - i * 0.01;
    if (sc > bestS) {
      bestS = sc;
      bestI = i;
    }
  });
  let out = "";
  for (let i = bestI; i < list.length; i++) {
    if (out && (out + " " + list[i]).length > MAX) break;
    out = out ? `${out} ${list[i]}` : list[i];
  }
  return out.length > MAX + 80 ? out.slice(0, MAX).replace(/\s+\S*$/, "") + "…" : out;
}

export function answerFor(doc: KbDoc, question: string): KbAnswer {
  if (doc.kind === "topic") return { text: doc.topic.text, links: doc.topic.links ?? [], actions: doc.topic.actions ?? [] };
  const c = doc.chunk;
  const label = PAGE_LABEL[c.u] ?? c.p;
  const links: ChatLink[] = [{ label: `Lees meer: ${label}`, to: c.u }];
  const wantsAanmelden = tokens(question).includes("aanmeld");
  const actions: ChatAction[] = wantsAanmelden
    ? ["vooroverleg", "aanmelding"]
    : ZORG_PAGES.includes(c.u)
      ? ["vooroverleg"]
      : [];
  return { text: excerpt(c.t, question), links, actions };
}

// Grenzen bepaald met een testset van vragen over de site (zie PR).
export const ANSWER_MIN = 2.2;
export const SUGGEST_MIN = 0.9;

export type KbResult = { answer: KbAnswer | null; suggestions: KbDoc[] };

const SPECIFIC = ["crisis", "ambulant", "wonen", "fase", "pdf", "indicatie", "klacht", "vacature"];

export function decide(hits: KbHit[], question: string): KbResult {
  // Wie zich wil aanmelden zonder een specifieke vraag, krijgt het algemene aanmeldantwoord met de chat-aanmelding.
  const qt = tokens(question);
  if (qt.includes("aanmeld") && !qt.some((t) => SPECIFIC.some((s) => t.includes(s)))) {
    const topic = TOPICS.find((t) => t.id === "aanmelden");
    if (topic) return { answer: answerFor({ kind: "topic", id: "t:aanmelden", label: topic.label, topic }, question), suggestions: [] };
  }
  const best = hits[0];
  if (best && best.score >= ANSWER_MIN && (best.coverage >= 0.5 || best.score >= 6)) return { answer: answerFor(best.doc, question), suggestions: [] };
  const seen = new Set<string>();
  const suggestions = hits
    .filter((h) => h.score >= SUGGEST_MIN)
    .map((h) => h.doc)
    .filter((d) => {
      const k = d.label.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, 3);
  return { answer: null, suggestions };
}

// ---------- Laden in de browser ----------
let indexPromise: Promise<KbIndex> | null = null;
export function loadIndex(): Promise<KbIndex> {
  indexPromise ??= fetch(asset("kb.json"))
    .then((r) => (r.ok ? (r.json() as Promise<KbChunk[]>) : []))
    .catch(() => [] as KbChunk[])
    .then(buildIndex);
  return indexPromise;
}

export async function searchKb(question: string): Promise<KbResult> {
  const index = await loadIndex();
  return decide(search(index, question), question);
}
