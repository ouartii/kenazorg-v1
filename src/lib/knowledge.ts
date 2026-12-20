// Kennisbank voor de chatbot-AI. Wordt bij elke build opgebouwd uit de content van de site
// en als public-loze, afgeschermde file (dist/api/_kb.txt) naast chat.php gezet.
import { AANBOD, CERTIFICATIONS, FAQ, HOME, HULPVRAGERS, KLACHTEN, NAV, OVERONS, SITE, UITSLUITING } from "../content/site";
import { SERVICE_LIST } from "../content/services";
import { VACATURE_LIST, vacaturePath } from "../content/vacatures";
import { AANMELD_FORM, VOOROVERLEG_FORM } from "../content/forms";

const qa = (items: { q: string; a: string }[]) => items.map((f) => `- V: ${f.q}\n  A: ${f.a}`).join("\n");

export function knowledgeText(): string {
  const s = SITE;
  const parts: string[] = [];
  parts.push(`# Organisatie
Naam: ${s.name}. Website: ${s.url}. Jeugdzorg voor meisjes en jonge vrouwen van ${s.ageRange}, gespecialiseerd in meidenspecifieke problematiek.
Adres: ${s.address.street}, ${s.address.postalCode} ${s.address.city}.
Telefoon: ${s.phone.display} en ${s.mobile.display}, tijdens kantoortijden (${s.officeHours}). E-mail: ${s.email}. Privacyvragen: ${s.emailAdmin}.
Noodgevallen: ${s.emergencyPhone.display}. Bij direct gevaar: 112. Huiselijk geweld/kindermishandeling: Veilig Thuis 0800-2000.
Slogan: ${s.tagline}
Certificering en keurmerken: ${CERTIFICATIONS.map((c) => c.name).join("; ")}.
Pagina's: ${[...NAV.map((n) => `${n.label} ${n.to}`), "Aanmelden /aanmelden/", "Vacatures /vacatures/", "Privacyverklaring /privacy-verklaring/"].join(", ")}.`);

  parts.push(`# Homepage
${HOME.hero.titleA} ${HOME.hero.titleB} ${HOME.hero.lead} ${HOME.hero.intro}
${HOME.niche.title} ${HOME.niche.body.join(" ")}
${HOME.herd.body}`);

  parts.push(`# Aanbod
${AANBOD.hero.lead}
## Ambulante begeleiding thuis
${AANBOD.ambulant.body.join(" ")} ${AANBOD.ambulant.levelsIntro} ${AANBOD.ambulant.levels.join(", ")}.
## Crisisopvang
${AANBOD.crisis.body.join(" ")}
## Beschermd & begeleid wonen
${AANBOD.wonen.intro}
${AANBOD.wonen.phases.map((p) => `Fase ${p.n} (${p.title}, ${p.sub}): ${p.text}`).join("\n")}
${AANBOD.wonen.closing}`);

  for (const sv of SERVICE_LIST) {
    parts.push(`# Dienst: ${sv.navLabel} (${sv.path})
${sv.hero.lead}
${sv.intro.body.join(" ")}
${sv.approach.map((a) => `${a.title}: ${a.text}`).join("\n")}
Veelgestelde vragen:
${qa(sv.faq)}`);
  }

  parts.push(`# Over ons
${OVERONS.metaphor.join(" ")}
${OVERONS.name.intro} ${OVERONS.name.het} ${OVERONS.name.wij} ${OVERONS.name.outro}
Visie: ${OVERONS.visie}
Missie: ${OVERONS.missie}`);

  parts.push(`# Hulpvragers
${HULPVRAGERS.groups.map((g) => `## ${g.title}\n${g.body.join(" ")}`).join("\n")}`);

  parts.push(`# Aanmelden
Er zijn twee routes: een vooroverleg aanvragen (${VOOROVERLEG_FORM.sections[0].fields.map((f) => f.label.toLowerCase()).join(", ")}) of een officiële aanmelding met het aanmeldformulier (online of als pdf), met onder meer: ${AANMELD_FORM.sections.map((x) => x.title.toLowerCase()).join(", ")}.
Beide kunnen ook direct in deze chat. Bijlagen kunnen in de chat tot samen 3 MB; grotere bestanden kunnen na de aanmelding worden nagestuurd naar ${s.email}.`);

  parts.push(`# Uitsluitingscriteria
${UITSLUITING.intro}
${UITSLUITING.items.map((i) => `- ${i}`).join("\n")}
${UITSLUITING.after.join(" ")}`);

  parts.push(`# Klachten
${KLACHTEN.intro.join(" ")}`);

  parts.push(`# Vacatures (/vacatures/)
${VACATURE_LIST.map((v) => `## ${v.title} (${vacaturePath(v)})\n${v.intro} ${v.lead}\n${v.sections.map((x) => `${x.title} ${(x.items ?? [x.text ?? ""]).join(" ")}`).join("\n")}\n${v.apply}`).join("\n")}
Open sollicitaties zijn welkom via /vacatures/.`);

  parts.push(`# Veelgestelde vragen
${qa(FAQ)}`);

  return parts.join("\n\n");
}
