// Dienstpagina's: /begeleid-wonen/, /crisis-opvang/, /ambulante-begeleiding/.
// Alle feiten komen uit de bestaande teksten van Kena Zorg (aanbod, over ons, hulpvragers,
// uitsluitingscriteria en het aanmeldformulier). Niets toevoegen wat Kena niet zelf heeft gezegd.

import { SITE } from "./site";

export type ServiceKey = "begeleid-wonen" | "crisis-opvang" | "ambulante-begeleiding";

export type ServiceContent = {
  key: ServiceKey;
  path: string;
  navLabel: string;
  topic: string; // in lopende tekst, bijv. "crisisopvang"
  seo: { title: string; description: string };
  hero: { eyebrow: string; title: string; lead: string; img: string; alt: string };
  intro: { title: string; body: string[] };
  h2: { special: string; specialText: string; approach: string; aanmeld: string; other: string; faq: string };
  approach: { title: string; text: string }[];
  faq: { q: string; a: string }[];
  serviceName: string;
};

const indicatie = {
  q: "Is er een indicatie nodig?",
  a: "Ja. Kena Zorg kan alleen zorg verlenen op basis van een geldige zorgindicatie. Bekijk vooraf ook de uitsluitingscriteria.",
};
const voorWie = {
  q: "Voor wie is deze begeleiding?",
  a: `Voor meisjes en jonge vrouwen van ${SITE.ageRange}. Kena Zorg is gespecialiseerd in meidenspecifieke problematiek.`,
};
const waar = {
  q: "Waar is Kena Zorg gevestigd?",
  a: `Kena Zorg is gevestigd aan de ${SITE.address.street} in ${SITE.address.postalCode} ${SITE.address.city}.`,
};
const aanmelden = {
  q: "Hoe meld ik een jeugdige aan?",
  a: "Vraag een vooroverleg aan om samen te kijken of Kena Zorg passend is, of doe direct een officiële aanmelding via het online formulier of de pdf.",
};

// Gedeelde werkwijze, uit de visie, missie en de teksten voor ouders en professionals.
const meidenspecifiek = {
  title: "Gespecialiseerd in meiden",
  text: "Al jarenlang zijn wij gespecialiseerd in de uitdagingen waar meisjes en jonge vrouwen in kwetsbare situaties mee te maken krijgen. Dit is onze niche en onze kracht.",
};
const maatwerk = {
  title: "Maatwerk en cultuursensitief",
  text: "Persoonlijke begeleiding, preventie en een cultuursensitieve aanpak, afgestemd op de unieke situatie van iedere jeugdige.",
};
const samen = {
  title: "Samen met ouders en netwerk",
  text: "Wij houden ouders en betrokkenen op de hoogte, zodat zij weten waar de jeugdige staat en welke stappen worden gezet. Vertrouwen, samenwerking en open communicatie staan voorop.",
};

export const SERVICES: Record<ServiceKey, ServiceContent> = {
  "begeleid-wonen": {
    key: "begeleid-wonen",
    path: "/begeleid-wonen/",
    navLabel: "Begeleid wonen",
    topic: "begeleid wonen",
    serviceName: "Beschermd en begeleid wonen voor meiden",
    seo: {
      title: "Begeleid wonen voor meiden in Amsterdam | Kena Zorg",
      description:
        "Beschermd en begeleid wonen voor meiden en jonge vrouwen (13–23 jaar) in Amsterdam, in drie fases: van 24/7 begeleiding naar zelfstandig wonen. Meld direct aan.",
    },
    hero: {
      eyebrow: "Beschermd & begeleid wonen",
      title: "Begeleid wonen voor meiden in Amsterdam",
      lead: "Begeleid en beschermd wonen voor meiden en jonge vrouwen van 13 tot 23 jaar: een veilige woonplek waar zij in drie fases werken aan hun zelfstandigheid.",
      img: "begeleid-wonen",
      alt: "Twee jonge vrouwen omhelzen elkaar troostend, beeld bij begeleid wonen",
    },
    intro: {
      title: "Wat is begeleid wonen bij Kena Zorg?",
      body: [
        "Begeleid wonen bij Kena Zorg biedt meiden en jonge vrouwen een stabiele woonomgeving met passende begeleiding. Hier werken zij aan hun zelfstandigheid, ontwikkelen ze hun kracht en gaan ze de uitdagingen in hun leven aan, want elk meisje en iedere jonge vrouw verdient een veilige plek om te groeien.",
        "Beschermd wonen is fase 1: de jeugdige verblijft in een kleinschalige groepsvoorziening met 24/7 begeleiding. Is terugkeer naar huis niet mogelijk, dan biedt Kena Zorg een zorgvuldig vervolg door doorstroming naar fase 2 of 3. Zo voorkomen we stilstand in de ontwikkeling en blijft er perspectief.",
      ],
    },
    h2: {
      special: "Begeleid wonen in drie fases",
      specialText: "Begeleid wonen verloopt bij Kena Zorg in drie fases, van 24/7 begeleiding naar zelfstandig wonen. Samen wordt gekeken welke fase passend is en of er doorgestroomd kan worden naar de volgende fase.",
      approach: "Zo werkt begeleid wonen bij Kena Zorg",
      aanmeld: "Begeleid wonen aanvragen",
      other: "Meer jeugdhulp voor meiden in Amsterdam",
      faq: "Veelgestelde vragen over begeleid wonen",
    },
    approach: [meidenspecifiek, { title: "Altijd perspectief", text: "Terugkeer naar huis is altijd het eerste doel. Lukt dat niet, dan stroomt de jeugdige door naar een volgende fase, zodat haar ontwikkeling niet stilvalt." }, maatwerk],
    faq: [
      voorWie,
      {
        q: "Wat is het verschil tussen de drie fases?",
        a: "Fase 1 is een kleinschalige groepsvoorziening met 24/7 begeleiding. In fase 2 woont de jeugdige semi-zelfstandig met andere meiden, met intensieve begeleiding. In fase 3 woont zij zelfstandig, met begeleiding op de achtergrond en ruimte voor maatwerk.",
      },
      {
        q: "Wat als een groepsvoorziening niet bij haar past?",
        a: "In fase 3 is ruimte voor maatwerk: voor meiden die minder geschikt zijn voor een groepsvoorziening, maar wel baat hebben bij begeleiding richting zelfstandigheid.",
      },
      indicatie,
      aanmelden,
      waar,
    ],
  },

  "crisis-opvang": {
    key: "crisis-opvang",
    path: "/crisis-opvang/",
    navLabel: "Crisis opvang",
    topic: "crisisopvang",
    serviceName: "Crisisopvang voor meiden",
    seo: {
      title: "Crisisopvang voor meiden in Amsterdam | Kena Zorg",
      description:
        "Direct een veilige plek nodig? Kena Zorg biedt crisisopvang voor meiden en jonge vrouwen (13–23 jaar) in Amsterdam, met rust, veiligheid en snelle begeleiding.",
    },
    hero: {
      eyebrow: "Crisisopvang",
      title: "Crisisopvang voor meiden in Amsterdam",
      lead: "Crisisopvang voor meiden en jonge vrouwen van 13 tot 23 jaar: direct een veilige plek, in een stabiele omgeving waar rust en veiligheid vooropstaan.",
      img: "crisisopvang",
      alt: "Jonge vrouw die rustig naar beneden kijkt, beeld bij crisisopvang",
    },
    intro: {
      title: "Wat is crisisopvang bij Kena Zorg?",
      body: [
        "Crisisopvang is er voor het moment waarop er direct een veilige plek nodig is. In de crisisopvang van Kena Zorg bieden we jongeren een stabiele omgeving waar rust en veiligheid vooropstaan.",
        "In de crisisopvang staat ons team van professionals klaar om snel te handelen en de juiste begeleiding te bieden, zodat de eerste stappen naar herstel meteen gezet kunnen worden. De begeleiding is gespecialiseerd in meisjes en jonge vrouwen: met lef, ervaring en oprechte toewijding staan wij naast meiden die extra steun nodig hebben.",
      ],
    },
    h2: {
      special: "Na de crisisopvang: de eerste stappen naar herstel",
      specialText: "Crisisopvang is bij Kena Zorg het begin: de eerste stappen naar herstel worden meteen gezet. Daarnaast biedt Kena Zorg",
      approach: "Zo werkt de crisisopvang van Kena Zorg",
      aanmeld: "Crisisopvang aanvragen",
      other: "Meer jeugdhulp voor meiden in Amsterdam",
      faq: "Veelgestelde vragen over crisisopvang",
    },
    approach: [
      { title: "Snel handelen", text: "Ons team van professionals staat klaar om snel te handelen en de juiste begeleiding te bieden." },
      meidenspecifiek,
      samen,
    ],
    faq: [
      voorWie,
      {
        q: "Hoe meld ik iemand aan voor crisisopvang?",
        a: "Bel Kena Zorg om de situatie te bespreken, of doe een officiële aanmelding. In het aanmeldformulier kun je bij ‘Aanmelding betreft’ crisisopvang aangeven.",
      },
      {
        q: "Welke begeleiding biedt Kena Zorg verder?",
        a: "Naast crisisopvang biedt Kena Zorg ambulante begeleiding thuis en beschermd & begeleid wonen in drie fases.",
      },
      indicatie,
      waar,
    ],
  },

  "ambulante-begeleiding": {
    key: "ambulante-begeleiding",
    path: "/ambulante-begeleiding/",
    navLabel: "Ambulante begeleiding",
    topic: "ambulante begeleiding",
    serviceName: "Ambulante begeleiding thuis",
    seo: {
      title: "Ambulante begeleiding thuis Amsterdam | Kena Zorg",
      description:
        "Ambulante begeleiding thuis voor meiden (13–23 jaar) in moeilijke thuissituaties in Amsterdam: licht, preventief of specialistisch. Vraag een vooroverleg aan.",
    },
    hero: {
      eyebrow: "Ambulante begeleiding thuis",
      title: "Ambulante begeleiding thuis in Amsterdam",
      lead: "Ambulante begeleiding thuis voor meiden en jonge vrouwen van 13 tot 23 jaar in moeilijke thuissituaties, erop gericht om een verder traject met de Jeugdzorg te voorkomen.",
      img: "hand-vast",
      alt: "Twee handen die elkaar vasthouden als teken van steun bij ambulante begeleiding",
    },
    intro: {
      title: "Wat is ambulante begeleiding bij Kena Zorg?",
      body: [
        "Ambulante begeleiding van Kena Zorg is begeleiding thuis bij moeilijke thuissituaties, door ervaren hulpverleners die daarin gespecialiseerd zijn. Elk gezin heeft zijn eigen complexe dynamiek.",
        "Met ambulante begeleiding thuis willen we een verder traject met de Jeugdzorg voorkomen en (verdere) ontwrichting van het gezin tegengaan. De jeugdige krijgt met onze begeleiding de steun die nodig is om obstakels te overwinnen en veerkracht op te bouwen.",
      ],
    },
    h2: {
      special: "Ambulante begeleiding: licht, preventief of specialistisch",
      specialText: "Ambulante begeleiding bij Kena Zorg is afhankelijk van de hulpvraag:",
      approach: "Zo werkt ambulante begeleiding bij Kena Zorg",
      aanmeld: "Ambulante begeleiding aanvragen",
      other: "Meer jeugdhulp voor meiden in Amsterdam",
      faq: "Veelgestelde vragen over ambulante begeleiding",
    },
    approach: [samen, meidenspecifiek, maatwerk],
    faq: [
      voorWie,
      {
        q: "Hoe intensief is de begeleiding?",
        a: "Dat hangt af van de hulpvraag: licht, preventief of juist specialistisch.",
      },
      {
        q: "Worden ouders betrokken?",
        a: "Ja. Wij houden ouders betrokken in het traject, zodat zij altijd weten waar hun dochter staat en welke stappen worden gezet.",
      },
      indicatie,
      aanmelden,
      waar,
    ],
  },
};

export const SERVICE_LIST = [SERVICES["ambulante-begeleiding"], SERVICES["crisis-opvang"], SERVICES["begeleid-wonen"]];
