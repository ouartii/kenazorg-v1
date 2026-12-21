// Kennisbank voor chatbot Kena. De tekst van alle pagina's wordt bij de build uit de gerenderde
// HTML gehaald (scripts/kb-extract.mjs). Hier staan alleen de vaste gegevens die niet als lopende
// tekst op een pagina staan (adres, nummers, kantoortijden, keurmerken, aanmelden via de chat).
import { CERTIFICATIONS, NAV, SITE } from "../content/site";

export type KbChunk = { p: string; u: string; h: string; q?: string; t: string };

export function knowledgeIntro(): string {
  const s = SITE;
  return `# Organisatie
Naam: ${s.name}. Website: ${s.url}. Jeugdzorg voor meisjes en jonge vrouwen van ${s.ageRange} in de regio Amsterdam.
Pagina's: ${[...NAV.map((n) => `${n.label} ${n.to}`), "Aanmelden /aanmelden/", "Vacatures /vacatures/", "Klachtenprocedure /klachtenprocedure/", "Uitsluitingscriteria /uitsluitingscriteria/", "Privacyverklaring /privacy-verklaring/"].join(", ")}.`;
}

export function knowledgeBase(): KbChunk[] {
  const s = SITE;
  const a = s.address;
  return [
    {
      p: "Contact",
      u: "/contact/",
      h: "Contactgegevens en bereikbaarheid",
      t: `Je bereikt Kena Zorg tijdens kantoortijden (${s.officeHours}) op ${s.phone.display} of ${s.mobile.display}. Mailen kan naar ${s.email}. Ons adres is ${a.street}, ${a.postalCode} ${a.city}. Vragen over privacy kun je mailen naar ${s.emailAdmin}. Je kunt ook een bericht sturen via het contactformulier op de website.`,
    },
    {
      p: "Contact",
      u: "/contact/",
      h: "Noodgevallen",
      t: `In noodgevallen is Kena Zorg bereikbaar op ${s.emergencyPhone.display}. Bij direct gevaar bel je 112. Bij huiselijk geweld of kindermishandeling kun je gratis en dag en nacht bellen met Veilig Thuis: 0800-2000.`,
    },
    {
      p: "Over ons",
      u: "/overons/",
      h: "Certificering en keurmerken",
      t: `Kena Zorg heeft de volgende certificering en keurmerken: ${CERTIFICATIONS.map((c) => c.name).join("; ")}.`,
    },
    {
      p: "Aanmelden",
      u: "/aanmelden/",
      h: "Aanmelden via de chat",
      t: `Je kunt een vooroverleg aanvragen of een officiële aanmelding doen via de website. Beide kunnen ook direct in deze chat, met dezelfde vragen als de formulieren. Bijlagen kunnen in de chat tot samen 3 MB; grotere bestanden kun je na de aanmelding nasturen naar ${s.email}.`,
    },
  ];
}
