// Vacatures. Nieuwe vacature: voeg een object toe aan VACATURE_LIST; de pagina,
// route, sitemap en Google for Jobs-gegevens worden automatisch gemaakt.

export type Vacature = {
  slug: string;
  title: string;
  meta: string[]; // korte labels op de kaart, bijv. "Bezoldigd"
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
];

export const vacaturePath = (v: Vacature) => `/vacatures/${v.slug}/`;
