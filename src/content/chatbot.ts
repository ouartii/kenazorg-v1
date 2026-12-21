// Chatbot "Kena": teksten, lokale antwoorden (zonder AI) en noodherkenning.
// Alle antwoorden komen uit de bestaande content van de site; niets toevoegen wat Kena niet zelf zegt.

import { AANBOD, FAQ, HULPVRAGERS, OVERONS, SITE, UITSLUITING } from "./site";
import { SERVICES } from "./services";
import { VACATURE_LIST, vacaturePath } from "./vacatures";

export type ChatLink = { label: string; to?: string; href?: string };
export type ChatAction = "vooroverleg" | "aanmelding" | "aanbod" | "contact" | "bellen" | "vacatures";

export const BOT = {
  name: "Kena",
  subtitle: "Digitale assistent van Kena Zorg",
  welcome: "Hoi! Ik ben Kena, de digitale assistent van Kena Zorg. Waarmee kan ik je helpen?",
  privacyNote: "Deel geen persoonlijke gegevens in vrije vragen. Gesprekken worden geanonimiseerd bewaard.",
  unknown: `Daar kan ik op onze website geen antwoord op vinden. Bel ons tijdens kantoortijden (${SITE.officeHours}) op ${SITE.phone.display}, of stel je vraag via het contactformulier.`,
  suggest: `Ik weet niet precies wat je bedoelt. Gaat je vraag over een van deze onderwerpen? Staat je vraag er niet bij, bel ons dan tijdens kantoortijden (${SITE.officeHours}) op ${SITE.phone.display} of gebruik het contactformulier.`,
  error: `Er ging iets mis. Bel ons tijdens kantoortijden (${SITE.officeHours}) op ${SITE.phone.display}, of gebruik het contactformulier.`,
};

export const ACTION_LINKS: Record<ChatAction, ChatLink> = {
  vooroverleg: { label: "Aanmelden vooroverleg" },
  aanmelding: { label: "Officiële aanmelding" },
  aanbod: { label: "Bekijk ons aanbod", to: "/aanbod/" },
  contact: { label: "Contactformulier", to: "/contact/" },
  bellen: { label: `Bel ${SITE.phone.display}`, href: SITE.phone.href },
  vacatures: { label: "Vacatures", to: "/vacatures/" },
};

// --- Noodherkenning (ook in vrije vragen in andere talen) ---------------------
export const EMERGENCY_RE =
  /\b(nood(geval|situatie)?|onveilig|gevaar|in gevaar|bedreig\w*|mishandel\w*|geweld|misbruik|weggelopen|emergency|unsafe|danger|abuse|violence)\b/i;
export const SELFHARM_RE =
  /(su[iï]cid\w*|zelfmoord|zelfdoding|niet meer leven|dood (wil|willen)|zelfbeschadig\w*|mezelf (pijn|iets aan)|kill myself|suicide|self[- ]?harm)/i;

export const EMERGENCY_TEXT = `Is er direct gevaar? Bel 112. Bij huiselijk geweld of kindermishandeling kun je gratis en dag en nacht bellen met Veilig Thuis: 0800-2000. Kena Zorg is in noodgevallen bereikbaar op ${SITE.emergencyPhone.display}.`;
export const SELFHARM_TEXT =
  "Denk je aan zelfdoding? Praat erover: bel 113 Zelfmoordpreventie op 0800-0113 (gratis, dag en nacht) of chat via 113.nl. Bij direct gevaar: bel 112.";
export const EMERGENCY_LINKS: ChatLink[] = [
  { label: "Bel 112", href: "tel:112" },
  { label: "Veilig Thuis 0800-2000", href: "tel:08002000" },
  { label: `Kena nood ${SITE.emergencyPhone.display}`, href: SITE.emergencyPhone.href },
];
export const SELFHARM_LINKS: ChatLink[] = [
  { label: "Bel 113: 0800-0113", href: "tel:08000113" },
  { label: "Bel 112", href: "tel:112" },
];

// --- Lokale antwoorden: snelknoppen en terugval als de AI niet beschikbaar is ---
export type Topic = { id: string; label: string; keys: string[]; text: string; links?: ChatLink[]; actions?: ChatAction[] };

const faq = (q: string) => FAQ.find((f) => f.q === q)?.a ?? "";

export const TOPICS: Topic[] = [
  {
    id: "voor-wie",
    label: "Voor wie is Kena Zorg?",
    keys: ["voor wie", "leeftijd", "jongen", "meisje", "meiden", "doelgroep", "who", "age"],
    text: faq("Voor wie is Kena Zorg?"),
  },
  {
    id: "ouders",
    label: "Voor ouders",
    keys: ["ouder", "ouders", "moeder", "vader", "dochter", "parents"],
    text: HULPVRAGERS.groups.find((g) => g.id === "ouders")!.body.join(" "),
    links: [{ label: "Lees meer: Hulpvragers", to: "/voor-ouders/" }],
    actions: ["vooroverleg"],
  },
  {
    id: "professionals",
    label: "Voor professionals",
    keys: ["professional", "professionals", "verwijzer", "hulpverlener", "samenwerking", "samenwerken"],
    text: HULPVRAGERS.groups.find((g) => g.id === "professionals")!.body.join(" "),
    links: [{ label: "Lees meer: Hulpvragers", to: "/voor-ouders/" }],
    actions: ["vooroverleg"],
  },
  {
    id: "aanbod",
    label: "Ons aanbod",
    keys: ["aanbod", "hulp", "begeleiding", "wat bieden", "diensten", "services", "help"],
    text: "Kena Zorg biedt ambulante begeleiding thuis, crisisopvang en beschermd & begeleid wonen in drie fases.",
    links: [
      { label: "Ambulante begeleiding", to: SERVICES["ambulante-begeleiding"].path },
      { label: "Crisisopvang", to: SERVICES["crisis-opvang"].path },
      { label: "Begeleid wonen", to: SERVICES["begeleid-wonen"].path },
    ],
  },
  {
    id: "ambulant",
    label: "Ambulante begeleiding",
    keys: ["ambulant", "thuis", "thuissituatie", "gezin", "licht", "preventief", "specialistisch", "home"],
    text: `${SERVICES["ambulante-begeleiding"].hero.lead} De begeleiding is licht, preventief of specialistisch, afhankelijk van de hulpvraag.`,
    links: [{ label: "Meer over ambulante begeleiding", to: SERVICES["ambulante-begeleiding"].path }],
    actions: ["vooroverleg"],
  },
  {
    id: "crisis",
    label: "Crisisopvang",
    keys: ["crisis", "opvang", "spoed", "direct een plek", "veilige plek", "shelter"],
    text: `${SERVICES["crisis-opvang"].hero.lead} Bel ons om de situatie te bespreken, of doe een officiële aanmelding.`,
    links: [{ label: "Meer over crisisopvang", to: SERVICES["crisis-opvang"].path }],
    actions: ["bellen", "aanmelding"],
  },
  {
    id: "wonen",
    label: "Begeleid wonen",
    keys: ["wonen", "woonplek", "fase", "fases", "groep", "zelfstandig", "beschermd", "housing", "living"],
    text: `${AANBOD.wonen.phases.map((p) => `Fase ${p.n}: ${p.short.toLowerCase()}`).join("; ")}. Terugkeer naar huis is altijd het eerste doel.`,
    links: [{ label: "Meer over begeleid wonen", to: SERVICES["begeleid-wonen"].path }],
    actions: ["vooroverleg"],
  },
  {
    id: "indicatie",
    label: "Is een indicatie nodig?",
    keys: ["indicatie", "beschikking", "verwijzing", "verwijzer", "gemeente", "referral"],
    text: faq("Is er een indicatie nodig?"),
    links: [{ label: "Uitsluitingscriteria", to: "/uitsluitingscriteria/" }],
  },
  {
    id: "aanmelden",
    label: "Aanmelden",
    keys: ["aanmeld", "inschrijv", "vooroverleg", "intake", "plaatsing", "apply", "register", "sign up"],
    text: "Je kunt je hier in de chat aanmelden voor een vooroverleg, of direct een officiële aanmelding doen.",
    actions: ["vooroverleg", "aanmelding"],
  },
  {
    id: "uitsluiting",
    label: "Uitsluitingscriteria",
    keys: ["uitsluit", "criteria", "niet geschikt", "verslaving", "agressie", "jongens"],
    text: `${UITSLUITING.intro.replace(/:$/, "")} bijvoorbeeld een actieve, ernstige verslaving of agressief gedrag waardoor de veiligheid in gevaar komt. Bekijk de volledige lijst.`,
    links: [{ label: "Alle uitsluitingscriteria", to: "/uitsluitingscriteria/" }],
  },
  {
    id: "klacht",
    label: "Een klacht indienen",
    keys: ["klacht", "ontevreden", "complaint", "geschil"],
    text: faq("Waar kan ik terecht met een klacht?"),
    links: [{ label: "Klachtenprocedure", to: "/klachtenprocedure/" }],
  },
  {
    id: "contact",
    label: "Contact & adres",
    keys: ["contact", "bellen", "telefoon", "nummer", "adres", "waar zitten", "mail", "bereikbaar", "openingstijd", "kantoortijd", "open", "tijden", "hours", "phone", "address"],
    text: `Je bereikt ons tijdens kantoortijden (${SITE.officeHours}) op ${SITE.phone.display} of ${SITE.mobile.display}, of mail naar ${SITE.email}. Ons adres: ${SITE.address.street}, ${SITE.address.postalCode} ${SITE.address.city}.`,
    actions: ["bellen", "contact"],
  },
  {
    id: "vacatures",
    label: "Werken bij Kena",
    keys: ["vacature", "werken bij", "solliciteer", "baan", "job", "stage", "werk"],
    text: `Er ${VACATURE_LIST.length === 1 ? "staat nu 1 vacature" : `staan nu ${VACATURE_LIST.length} vacatures`} open: ${VACATURE_LIST.map((v) => v.title).join(", ")}. Een open sollicitatie is ook welkom.`,
    links: VACATURE_LIST.map((v) => ({ label: v.title, to: vacaturePath(v) })),
    actions: ["vacatures"],
  },
  {
    id: "over",
    label: "Over Kena Zorg",
    keys: ["olifant", "naam kena", "betekenis", "over jullie", "over kena", "about"],
    text: `${OVERONS.name.intro} ${OVERONS.name.het} ${OVERONS.name.wij} Een kudde olifanten staat voor kracht, intelligentie en bescherming.`,
    links: [{ label: "Over ons", to: "/overons/" }],
  },
];

export const QUICK_TOPICS = ["aanbod", "voor-wie", "contact", "vacatures"];
