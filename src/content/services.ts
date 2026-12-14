// Dienstpagina's: /begeleid-wonen/, /crisis-opvang/, /ambulante-begeleiding/.
// Alle feiten komen uit de bestaande teksten van Kena Zorg (aanbod, over ons, hulpvragers,
// uitsluitingscriteria en het aanmeldformulier). Niets toevoegen wat Kena niet zelf heeft gezegd.

import { AANBOD, SITE } from "./site";

export type ServiceKey = "begeleid-wonen" | "crisis-opvang" | "ambulante-begeleiding";

export type ServiceContent = {
  key: ServiceKey;
  path: string;
  navLabel: string;
  topic: string; // in lopende tekst, bijv. "crisisopvang"
  seo: { title: string; description: string };
  hero: { eyebrow: string; title: string; lead: string; img: string; alt: string };
  intro: { title: string; body: string[] };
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
      title: "Begeleid wonen voor meiden en jonge vrouwen",
      lead: "Een veilige, stabiele woonplek met passende begeleiding, waarin meiden in drie fases werken aan hun zelfstandigheid.",
      img: "begeleid-wonen",
      alt: "Twee jonge vrouwen omhelzen elkaar troostend, beeld bij begeleid wonen",
    },
    intro: {
      title: "Een veilige plek om te groeien",
      body: [
        "Elk meisje en iedere jonge vrouw verdient een veilige plek om te groeien. Kena Zorg biedt een stabiele woonomgeving met passende begeleiding, waarin meiden kunnen werken aan hun zelfstandigheid, hun kracht ontwikkelen en de uitdagingen in hun leven aangaan.",
        AANBOD.wonen.intro,
      ],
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
      title: "Crisisopvang: direct een veilige plek",
      lead: "Soms is er direct een veilige plek nodig. In onze crisisopvang bieden we jongeren een stabiele omgeving waar rust en veiligheid vooropstaan.",
      img: "crisisopvang",
      alt: "Jonge vrouw die rustig naar beneden kijkt, beeld bij crisisopvang",
    },
    intro: {
      title: "Rust en veiligheid voorop",
      body: [
        AANBOD.crisis.body[1],
        "De begeleiding is gespecialiseerd in meisjes en jonge vrouwen. Met lef, ervaring en oprechte toewijding staan wij naast meiden die extra steun nodig hebben, in een omgeving waarin zij kunnen herstellen.",
      ],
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
    ],
  },

  "ambulante-begeleiding": {
    key: "ambulante-begeleiding",
    path: "/ambulante-begeleiding/",
    navLabel: "Ambulante begeleiding",
    topic: "ambulante begeleiding",
    serviceName: "Ambulante begeleiding thuis",
    seo: {
      title: "Ambulante begeleiding thuis in Amsterdam | Kena Zorg",
      description:
        "Ambulante begeleiding thuis voor meiden (13–23 jaar) in moeilijke thuissituaties in Amsterdam: licht, preventief of specialistisch. Vraag een vooroverleg aan.",
    },
    hero: {
      eyebrow: "Ambulante begeleiding thuis",
      title: "Ambulante begeleiding bij moeilijke thuissituaties",
      lead: "Begeleiding thuis, erop gericht om een verder traject met de Jeugdzorg te voorkomen en (verdere) ontwrichting van het gezin tegen te gaan.",
      img: "hand-vast",
      alt: "Twee handen die elkaar vasthouden als teken van steun bij ambulante begeleiding",
    },
    intro: {
      title: "Steun waar het nodig is: thuis",
      body: [
        "Onze ervaren hulpverleners zijn gespecialiseerd in het begeleiden van moeilijke thuissituaties. Elk gezin heeft zijn eigen complexe dynamiek.",
        AANBOD.ambulant.body[1],
      ],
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
    ],
  },
};

export const SERVICE_LIST = [SERVICES["ambulante-begeleiding"], SERVICES["crisis-opvang"], SERVICES["begeleid-wonen"]];
