// Vacatures. Nieuwe vacature: voeg een object toe aan VACATURE_LIST; de pagina,
// route, sitemap en Google for Jobs-gegevens worden automatisch gemaakt.

export type Vacature = {
  slug: string;
  title: string;
  meta: string[]; // korte labels op de kaart, bijv. "Bezoldigd"
  employmentType?: ("FULL_TIME" | "PART_TIME" | "TEMPORARY" | "OTHER")[];
  datePosted: string; // JJJJ-MM-DD
  intro: string;
  lead: string;
  sections: { title: string; items?: string[]; text?: string }[];
  apply: string;
  seo: { title: string; description: string };
};

export const VACATURE_LIST: Vacature[] = [
  {
    slug: "lid-raad-van-toezicht",
    title: "Lid Raad van Toezicht",
    meta: ["Bezoldigd", "Toezichthoudende functie"],
    datePosted: "2026-12-17",
    intro: "Wil jij vanuit jouw kennis en ervaring bijdragen aan de kwaliteit en toekomst van de jeugdzorg?",
    lead: "Kena Zorg is op zoek naar betrokken, onafhankelijke en maatschappelijk gedreven leden voor haar Raad van Toezicht.",
    sections: [
      {
        title: "Wat ga je doen?",
        items: [
          "Toezicht houden op het beleid, de kwaliteit en continuïteit van Kena Zorg.",
          "Adviseren en fungeren als sparringpartner van de directie.",
          "Bijdragen aan de strategische ontwikkeling van de organisatie.",
        ],
      },
      {
        title: "Wie zoeken wij?",
        items: [
          "Je hebt affiniteit met de jeugdzorg.",
          "Je beschikt over deskundigheid op het gebied van zorg, financiën, juridische zaken, bedrijfsvoering of bestuurlijk toezicht.",
          "Je bent integer, onafhankelijk, kritisch en verbindend.",
          "Je voldoet aan de wettelijke onafhankelijkheidseisen.",
        ],
      },
      {
        title: "Wat bieden wij?",
        text: "Een bezoldigde toezichthoudende functie binnen een dynamische zorgorganisatie, waarin je vanuit jouw expertise een waardevolle bijdrage levert aan de verdere ontwikkeling van Kena Zorg en de kwaliteit van de jeugdzorg.",
      },
    ],
    apply: "Wij ontvangen graag jouw cv en motivatie.",
    seo: {
      title: "Vacature Lid Raad van Toezicht (bezoldigd) | Kena Zorg",
      description:
        "Kena Zorg zoekt betrokken, onafhankelijke leden voor de Raad van Toezicht. Bezoldigde functie in de jeugdzorg in Amsterdam. Stuur je cv en motivatie.",
    },
  },
  {
    slug: "social-work-begeleider",
    title: "Social Work begeleider (hbo, SKJ)",
    meta: ["28–36 uur", "Dag- en avonddiensten", "Hbo + SKJ"],
    employmentType: ["FULL_TIME", "PART_TIME"],
    datePosted: "2026-12-17",
    intro: "Wil jij meiden en jonge vrouwen helpen om van kwetsbaarheid naar kracht te groeien?",
    lead: "Kena Zorg zoekt een betrokken Social Work begeleider met een hbo-diploma en SKJ-registratie. Je begeleidt meiden en jonge vrouwen van 13 tot 23 jaar in beschermd en begeleid wonen, en waar nodig ambulant of in de crisisopvang.",
    sections: [
      {
        title: "Wat ga je doen?",
        items: [
          "Je begeleidt meiden en jonge vrouwen van 13 tot 23 jaar in hun dagelijks leven en bij het werken aan hun persoonlijke doelen.",
          "Je werkt in onze woonfases: de kleinschalige groepsvoorziening met 24/7 begeleiding, semi-zelfstandig wonen en zelfstandig wonen.",
          "Je ondersteunt bij dagelijkse vaardigheden, het maken van keuzes en het vergroten van zelfstandigheid.",
          "Je stelt samen met de jeugdige en haar netwerk doelen op en houdt de voortgang bij in het cliëntdossier.",
          "Je werkt nauw samen met ouders, verwijzers, school en andere betrokkenen, open en transparant.",
          "Je signaleert risico's en zorgen op tijd en bespreekt die in het team.",
        ],
      },
      {
        title: "Wie zoeken wij?",
        items: [
          "Je hebt een afgeronde hbo-opleiding Social Work, SPH, MWD, Pedagogiek of vergelijkbaar.",
          "Je bent geregistreerd in het Kwaliteitsregister Jeugd (SKJ).",
          "Je hebt affiniteit met meidenspecifieke problematiek en werkt cultuursensitief.",
          "Je bent betrokken, stevig en betrouwbaar, en je durft naast meiden te staan die extra steun nodig hebben.",
          "Je werkt planmatig, rapporteert zorgvuldig en bent een echte teamspeler.",
          "Je bent beschikbaar voor dag- en avonddiensten.",
          "Je kunt een Verklaring Omtrent het Gedrag (VOG) overleggen.",
        ],
      },
      {
        title: "Wat bieden wij?",
        items: [
          "Een functie van 28 tot 36 uur per week in dag- en avonddiensten.",
          "Salaris volgens de cao Jeugdzorg, schaal 8 (jeugdzorgwerker C), afhankelijk van opleiding en ervaring, plus 8% vakantiegeld en 8,3% eindejaarsuitkering.",
          "Een jaarcontract met uitzicht op een vast contract.",
          "Betekenisvol werk binnen een organisatie die gespecialiseerd is in de begeleiding van meiden en jonge vrouwen.",
          "Een warm en divers team dat voor elkaar klaarstaat, zoals onze collega's het zelf omschrijven.",
          "Waardering voor je werk en ruimte om te groeien.",
          "Afwisseling: geen dag is hetzelfde.",
        ],
      },
    ],
    apply: "Wij ontvangen graag jouw cv en motivatie.",
    seo: {
      title: "Vacature Social Work begeleider SKJ Amsterdam | Kena Zorg",
      description:
        "Kena Zorg zoekt een hbo Social Work begeleider met SKJ-registratie voor begeleid wonen van meiden (13–23 jaar) in Amsterdam. Solliciteer direct met je cv.",
    },
  },
  {
    slug: "kwaliteitsmedewerker-zorg",
    title: "Kwaliteitsmedewerker Zorg",
    meta: ["24–32 uur", "Kwaliteit & beleid", "ISO 9001"],
    employmentType: ["PART_TIME"],
    datePosted: "2026-12-17",
    intro: "Zorg jij ervoor dat goede zorg ook aantoonbaar goed geregeld is?",
    lead: "Kena Zorg is ISO 9001-gecertificeerd en wil de kwaliteit van de zorg voor meiden en jonge vrouwen blijven verbeteren. Daarvoor zoeken wij een nauwkeurige en verbindende Kwaliteitsmedewerker Zorg.",
    sections: [
      {
        title: "Wat ga je doen?",
        items: [
          "Je beheert en verbetert ons kwaliteitsmanagementsysteem en bereidt interne en externe audits voor, waaronder de ISO 9001-certificering.",
          "Je houdt het kwaliteitshandboek, protocollen en werkinstructies actueel en zorgt dat collega's ze kennen en toepassen.",
          "Je ondersteunt de klachtenprocedure: registreren, analyseren en archiveren van meldingen en het volgen van verbetermaatregelen.",
          "Je verzamelt en analyseert kwaliteitsgegevens en levert input voor de jaarlijkse directiebeoordeling.",
          "Je volgt wet- en regelgeving in de jeugdzorg, zoals de Jeugdwet en de AVG, en vertaalt die naar de praktijk.",
          "Je adviseert de directie en ondersteunt teams bij verbeteracties.",
        ],
      },
      {
        title: "Wie zoeken wij?",
        items: [
          "Je hebt hbo-werk- en denkniveau, bij voorkeur met een opleiding in zorg, kwaliteit of bedrijfsvoering.",
          "Je hebt kennis van of ervaring met kwaliteitsmanagementsystemen, bij voorkeur ISO 9001.",
          "Je hebt affiniteit met de jeugdzorg en kennis van relevante wet- en regelgeving.",
          "Je bent nauwkeurig, analytisch en zelfstandig, en je weet collega's op een toegankelijke manier mee te nemen.",
          "Je kunt een Verklaring Omtrent het Gedrag (VOG) overleggen.",
        ],
      },
      {
        title: "Wat bieden wij?",
        items: [
          "Een functie van 24 tot 32 uur per week.",
          "Salaris volgens de cao Jeugdzorg, schaal 9, afhankelijk van opleiding en ervaring, plus 8% vakantiegeld en 8,3% eindejaarsuitkering.",
          "Een jaarcontract met uitzicht op een vast contract.",
          "Een zichtbare rol in de kwaliteit van de zorg voor meiden en jonge vrouwen.",
          "Korte lijnen met de directie en ruimte voor jouw verbeterideeën.",
          "Een warm en divers team waar je werk wordt gezien en gewaardeerd.",
        ],
      },
    ],
    apply: "Wij ontvangen graag jouw cv en motivatie.",
    seo: {
      title: "Vacature Kwaliteitsmedewerker Zorg Amsterdam | Kena Zorg",
      description:
        "Kena Zorg zoekt een Kwaliteitsmedewerker Zorg: kwaliteitssysteem, ISO 9001-audits, klachtenprocedure en wet- en regelgeving in de jeugdzorg. Solliciteer direct.",
    },
  },
];

export const vacaturePath = (v: Vacature) => `/vacatures/${v.slug}/`;
