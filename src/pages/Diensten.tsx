import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ClipboardList, FileText, Phone, Users } from "lucide-react";
import { AANBOD, SITE } from "../content/site";
import { SERVICES, SERVICE_LIST, type ServiceContent, type ServiceKey } from "../content/services";
import { ORGANIZATION, useSEO } from "../lib/seo";
import { track } from "../lib/analytics";
import { BlockFrame, Elephant, Eyebrow, Img, PageHero } from "../components/ui";
import { CtaBand, Faq, faqJsonLd } from "../components/Sections";
import { PhasePath } from "../components/PhasePath";

function useServiceSEO(s: ServiceContent) {
  useSEO({
    title: s.seo.title,
    description: s.seo.description,
    path: s.path,
    breadcrumb: [
      { name: "Aanbod", path: "/aanbod/" },
      { name: s.navLabel, path: s.path },
    ],
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: s.serviceName,
        description: s.seo.description,
        serviceType: "Jeugdhulp",
        provider: { "@id": ORGANIZATION["@id"] },
        areaServed: ORGANIZATION.areaServed,
        audience: ORGANIZATION.audience,
        url: `${SITE.url}${s.path}`,
      },
      faqJsonLd(s.faq),
    ],
  });
}

/** Aanmeldblok: de twee routes van de huidige site, direct onder de relevante inhoud. */
function AanmeldKeuze({ title, text, crisis = false }: { title: string; text: string; crisis?: boolean }) {
  return (
    <section aria-labelledby="aanmelden-keuze" className="pb-20 lg:pb-28">
      <div className="wrap">
        <div className="grid gap-10 rounded-[2.5rem] bg-espresso p-8 text-cream sm:p-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="eyebrow !text-sand before:!bg-sand">Aanmelden</p>
            <h2 id="aanmelden-keuze" className="text-display-md text-cream">
              {title}
            </h2>
            <p className="mt-4 text-[18px] text-cream/80">{text}</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {crisis && (
              <li className="sm:col-span-2">
                <a
                  href={SITE.phone.href}
                  onClick={() => track("click_phone", { location: "dienst_crisis" })}
                  className="group flex items-center gap-4 rounded-[1.75rem] bg-sand p-6 text-espresso transition-colors hover:bg-blush"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-espresso text-cream">
                    <Phone size={20} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[15px] font-semibold">Direct overleggen? Bel ons</span>
                    <span className="font-display text-[28px] leading-tight">{SITE.phone.display}</span>
                    <span className="text-bark"> · {SITE.mobile.display}</span>
                  </span>
                </a>
              </li>
            )}
            <li>
              <Link
                to="/aanmelden-vooroverleg/"
                className="group flex h-full flex-col rounded-[1.75rem] border border-cream/20 p-6 transition-colors hover:bg-cream/5"
              >
                <Users size={24} className="text-sand" aria-hidden="true" />
                <span className="mt-4 font-display text-[26px] leading-tight">Vooroverleg aanvragen</span>
                <span className="mt-2 flex-1 text-[15px] text-cream/75">Eerst samen kijken of Kena Zorg passend is.</span>
                <span className="mt-5 inline-flex items-center gap-2 font-semibold text-sand">
                  Vooroverleg <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </li>
            <li>
              <Link
                to="/aanmeldformulier/"
                className="group flex h-full flex-col rounded-[1.75rem] bg-cream p-6 text-espresso transition-colors hover:bg-blush"
              >
                <FileText size={24} className="text-clay-700" aria-hidden="true" />
                <span className="mt-4 font-display text-[26px] leading-tight">Officiële aanmelding</span>
                <span className="mt-2 flex-1 text-[15px] text-bark">Direct aanmelden, online of met de pdf.</span>
                <span className="mt-5 inline-flex items-center gap-2 font-semibold text-clay-700">
                  Aanmeldformulier <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

function FactsCard() {
  const facts = [
    ["Voor wie", `Meisjes en jonge vrouwen van ${SITE.ageRange}`],
    ["Indicatie", "Alleen op basis van een geldige zorgindicatie"],
    ["Aanmelden", "Via een vooroverleg of een officiële aanmelding"],
    ["Locatie", `${SITE.address.street}, ${SITE.address.city}`],
  ];
  return (
    <aside aria-label="In het kort" className="rounded-[2rem] bg-linen p-7 sm:p-9">
      <h2 className="font-display text-[28px] leading-tight">In het kort</h2>
      <dl className="mt-5 divide-y divide-espresso/10">
        {facts.map(([k, v]) => (
          <div key={k} className="grid gap-1 py-3 sm:grid-cols-[7.5rem_1fr]">
            <dt className="text-[15px] font-semibold text-taupe">{k}</dt>
            <dd className="text-espresso">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-[15px] text-bark">
        Bekijk ook de{" "}
        <Link to="/uitsluitingscriteria/" className="link">
          uitsluitingscriteria
        </Link>
        .
      </p>
      <Link to="/aanmelden/" className="btn-primary mt-6 w-full">
        <ClipboardList size={18} aria-hidden="true" /> Aanmelden
      </Link>
    </aside>
  );
}

function OtherServices({ current }: { current: ServiceKey }) {
  return (
    <section aria-labelledby="ook-titel" className="bg-linen py-20 lg:py-24">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow>Ook bij Kena Zorg</Eyebrow>
            <h2 id="ook-titel" className="text-display-md">
              Ander aanbod
            </h2>
          </div>
          <Link to="/aanbod/" className="link">
            Bekijk het volledige aanbod
          </Link>
        </div>
        <ul className="mt-10 grid gap-5 md:grid-cols-2">
          {SERVICE_LIST.filter((s) => s.key !== current).map((s) => (
            <li key={s.key}>
              <Link to={s.path} className="group grid h-full grid-cols-[7rem_1fr] items-center gap-5 rounded-[2rem] bg-cream p-4 transition-shadow hover:shadow-soft sm:grid-cols-[9rem_1fr]">
                <Img name={s.hero.img} alt="" sizes="160px" className="aspect-square w-full rounded-[1.5rem] object-cover object-[center_25%]" />
                <span className="pr-3">
                  <span className="block font-display text-[28px] leading-tight text-espresso">{s.navLabel}</span>
                  <span className="mt-1 line-clamp-2 block text-[15px] text-bark">{s.hero.lead}</span>
                  <span className="mt-3 inline-flex items-center gap-2 font-semibold text-clay-700">
                    Meer informatie <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ServicePage({ s, children, aanmeld }: { s: ServiceContent; children: ReactNode; aanmeld: ReactNode }) {
  useServiceSEO(s);
  return (
    <>
      <PageHero
        eyebrow={s.hero.eyebrow}
        title={s.hero.title}
        lead={s.hero.lead}
        crumbs={[
          { name: "Aanbod", path: "/aanbod/" },
          { name: s.navLabel, path: s.path },
        ]}
        image={{ name: s.hero.img, alt: s.hero.alt }}
      >
        <Link to="/aanmelden/" className="btn-primary">
          Aanmelden <ArrowRight size={18} aria-hidden="true" />
        </Link>
        <a href={SITE.phone.href} onClick={() => track("click_phone", { location: `hero_${s.key}` })} className="btn-ghost">
          <Phone size={17} aria-hidden="true" /> {SITE.phone.display}
        </a>
      </PageHero>

      <section aria-labelledby="intro-titel" className="pb-20 lg:pb-28">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Eyebrow>{s.hero.eyebrow}</Eyebrow>
            <h2 id="intro-titel" className="text-display-lg">
              {s.intro.title}
            </h2>
            <div className="prose-kena mt-6 max-w-prose text-[18px] text-bark">
              {s.intro.body.map((t) => (
                <p key={t.slice(0, 24)}>{t}</p>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5 lg:pl-6">
            <FactsCard />
          </div>
        </div>
      </section>

      {children}

      <section aria-labelledby="werkwijze-titel" className="py-20 lg:py-24">
        <div className="wrap">
          <Eyebrow>Onze werkwijze</Eyebrow>
          <h2 id="werkwijze-titel" className="max-w-[20ch] text-display-lg">
            Zo begeleiden wij
          </h2>
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {s.approach.map((a, i) => (
              <li key={a.title} className="rounded-[2rem] border border-espresso/10 bg-white p-8">
                <Elephant className={["w-12", "w-14", "w-16"][i]} />
                <h3 className="mt-5 text-[28px] leading-tight">{a.title}</h3>
                <p className="mt-3 text-bark">{a.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {aanmeld}
      <OtherServices current={s.key} />
      <Faq items={s.faq} title={`Veelgestelde vragen over ${s.topic}`} />
      <CtaBand />
    </>
  );
}

export function BegeleidWonen() {
  const s = SERVICES["begeleid-wonen"];
  return (
    <ServicePage
      s={s}
      aanmeld={
        <AanmeldKeuze
          title="Begeleid wonen aanvragen"
          text="Samen wordt gekeken welke fase passend is. Begin met een vooroverleg of meld direct officieel aan."
        />
      }
    >
      <section aria-labelledby="fases-titel" className="bg-blush/50 py-20 lg:py-28">
        <div className="wrap">
          <Eyebrow>In drie fases</Eyebrow>
          <h2 id="fases-titel" className="max-w-[22ch] text-display-lg">
            Van 24/7 begeleiding naar zelfstandig wonen
          </h2>
          <p className="mt-5 max-w-prose text-[18px] text-bark">{AANBOD.wonen.pathTitle}</p>
          <PhasePath />
          <figure className="mx-auto mt-16 max-w-3xl text-center">
            <blockquote className="font-display text-[clamp(1.5rem,2.6vw,2.2rem)] italic leading-snug text-espresso">
              {AANBOD.wonen.closing}
            </blockquote>
          </figure>
        </div>
      </section>
    </ServicePage>
  );
}

export function CrisisOpvang() {
  const s = SERVICES["crisis-opvang"];
  return (
    <ServicePage
      s={s}
      aanmeld={
        <AanmeldKeuze
          crisis
          title="Crisisopvang nodig?"
          text="Bel ons om de situatie te bespreken, of meld direct aan. In het aanmeldformulier kun je crisisopvang aangeven."
        />
      }
    >
      <section aria-labelledby="na-crisis-titel" className="bg-linen py-20 lg:py-28">
        <div className="wrap grid items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <BlockFrame flip>
              <Img
                name="omhelzing"
                alt="Twee meiden die elkaar lachend omhelzen"
                sizes="(min-width: 1024px) 460px, 100vw"
                className="shape-arch-l aspect-[4/5] w-full object-cover"
              />
            </BlockFrame>
          </div>
          <div className="lg:col-span-7 lg:pl-8">
            <Eyebrow>Na de eerste opvang</Eyebrow>
            <h2 id="na-crisis-titel" className="text-display-lg">
              De eerste stappen naar herstel
            </h2>
            <p className="mt-6 max-w-prose text-[18px] text-bark">
              In de crisisopvang worden de eerste stappen naar herstel meteen gezet. Kena Zorg biedt daarnaast{" "}
              <Link to="/ambulante-begeleiding/" className="link">
                ambulante begeleiding thuis
              </Link>{" "}
              en{" "}
              <Link to="/begeleid-wonen/" className="link">
                beschermd & begeleid wonen
              </Link>{" "}
              in drie fases.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={SITE.phone.href} onClick={() => track("click_phone", { location: "crisis_sectie" })} className="btn-primary">
                <Phone size={17} aria-hidden="true" /> Bel {SITE.phone.display}
              </a>
              <Link to="/aanmeldformulier/" className="btn-ghost">
                Officiële aanmelding
              </Link>
            </div>
          </div>
        </div>
      </section>
    </ServicePage>
  );
}

export function AmbulanteBegeleiding() {
  const s = SERVICES["ambulante-begeleiding"];
  return (
    <ServicePage
      s={s}
      aanmeld={
        <AanmeldKeuze
          title="Ambulante begeleiding aanvragen"
          text="Begin met een vooroverleg, of meld direct aan met het officiële aanmeldformulier."
        />
      }
    >
      <section aria-labelledby="niveaus-titel" className="bg-linen py-20 lg:py-28">
        <div className="wrap grid items-center gap-14 lg:grid-cols-12">
          <div className="lg:order-2 lg:col-span-5">
            <BlockFrame>
              <Img
                name="help"
                alt="Letterblokjes die het woord HELP vormen op een terracotta ondergrond"
                sizes="(min-width: 1024px) 460px, 100vw"
                className="shape-arch aspect-[4/5] w-full object-cover"
              />
            </BlockFrame>
          </div>
          <div className="lg:order-1 lg:col-span-7 lg:pr-8">
            <Eyebrow>Afgestemd op de hulpvraag</Eyebrow>
            <h2 id="niveaus-titel" className="text-display-lg">
              Licht, preventief of specialistisch
            </h2>
            <p className="mt-6 max-w-prose text-[18px] text-bark">{AANBOD.ambulant.levelsIntro}</p>
            <ul className="mt-6 flex flex-wrap gap-3">
              {AANBOD.ambulant.levels.map((l) => (
                <li key={l} className="rounded-full border border-clay/50 bg-white px-6 py-3 font-display text-[26px] italic text-clay-800">
                  {l}
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-prose text-[18px] text-bark">
              Is thuis wonen niet (meer) mogelijk? Bekijk dan{" "}
              <Link to="/begeleid-wonen/" className="link">
                begeleid wonen
              </Link>{" "}
              of, als er direct een veilige plek nodig is,{" "}
              <Link to="/crisis-opvang/" className="link">
                crisisopvang
              </Link>
              .
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/aanmelden-vooroverleg/" className="btn-primary">
                Vooroverleg aanvragen <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </ServicePage>
  );
}
