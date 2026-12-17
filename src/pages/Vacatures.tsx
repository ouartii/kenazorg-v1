import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Briefcase, Check, MapPin, Send } from "lucide-react";
import { SITE, VACATURES } from "../content/site";
import { SOLLICITATIE_FORM } from "../content/forms";
import { VACATURE_LIST, vacaturePath, type Vacature as VacatureType } from "../content/vacatures";
import { ORGANIZATION, useSEO } from "../lib/seo";
import { Breadcrumbs, Elephant, Eyebrow } from "../components/ui";
import { DynamicForm } from "../components/Form";
import { TeamQuotes } from "./OverOns";
import { NotFound } from "./InfoPages";

function Meta({ v, light = false }: { v: VacatureType; light?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {[...v.meta, SITE.address.city].map((m) => (
        <li
          key={m}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[14px] font-semibold ${
            light ? "bg-cream/10 text-sand" : "bg-linen text-bark"
          }`}
        >
          {m === SITE.address.city && <MapPin size={14} aria-hidden="true" />}
          {m}
        </li>
      ))}
    </ul>
  );
}

/** Overzicht: alle vacatures met een solliciteerknop, plus open sollicitatie. */
export function Vacatures() {
  useSEO({
    title: "Vacatures jeugdzorg Amsterdam | Werken bij Kena Zorg",
    description:
      "Bekijk de vacatures van Kena Zorg en solliciteer direct. Werken in de jeugdzorg voor meiden en jonge vrouwen in Amsterdam? Ook een open sollicitatie is welkom.",
    path: "/vacatures/",
    breadcrumb: [{ name: "Vacatures", path: "/vacatures/" }],
  });
  return (
    <>
      <section className="relative overflow-hidden pb-16 pt-8 sm:pt-12">
        <Elephant color="#E7D4C8" className="pointer-events-none absolute -right-24 top-6 hidden w-[480px] lg:block" />
        <div className="wrap relative">
          <Breadcrumbs items={[{ name: "Vacatures", path: "/vacatures/" }]} />
          <Eyebrow>Werken bij ons</Eyebrow>
          <h1 className="max-w-[18ch] text-display-lg">Vacatures bij Kena Zorg</h1>
          <p className="mt-6 max-w-prose text-[19px] text-bark">
            Bij Kena Zorg werk je samen aan een veilige plek voor meiden en jonge vrouwen. Bekijk onze openstaande vacatures en
            solliciteer direct.
          </p>

          <h2 className="sr-only">Openstaande vacatures</h2>
          <ul className="mt-12 grid gap-5">
            {VACATURE_LIST.map((v) => (
              <li key={v.slug}>
                <article className="grid gap-6 rounded-[2rem] border border-espresso/10 bg-white p-7 transition-shadow hover:shadow-soft sm:p-9 lg:grid-cols-[1fr_auto] lg:items-center">
                  <div>
                    <Meta v={v} />
                    <h3 className="mt-4 text-[clamp(1.8rem,3vw,2.4rem)] leading-tight">
                      <Link to={vacaturePath(v)} className="hover:text-clay-700">
                        {v.title}
                      </Link>
                    </h3>
                    <p className="mt-2 max-w-prose text-bark">{v.intro}</p>
                  </div>
                  <div className="flex flex-wrap gap-3 lg:flex-col lg:items-stretch">
                    <Link to={`${vacaturePath(v)}#solliciteren`} className="btn-primary">
                      <Send size={17} aria-hidden="true" /> Solliciteer direct
                    </Link>
                    <Link to={vacaturePath(v)} className="btn-ghost">
                      Bekijk vacature <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="open-sollicitatie" aria-labelledby="open-titel" className="bg-linen py-20 lg:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Open sollicitatie</Eyebrow>
            <h2 id="open-titel" className="text-display-md">
              Geen passende vacature?
            </h2>
            <p className="mt-5 text-[18px] text-bark">{VACATURES.lead}</p>
          </div>
          <div className="lg:col-span-8">
            <div className="rounded-[2rem] bg-white p-6 shadow-soft sm:p-10">
              <DynamicForm def={SOLLICITATIE_FORM} consent hidden={{ vacature: "Open sollicitatie" }} />
            </div>
          </div>
        </div>
      </section>

      <TeamQuotes cta={false} />
    </>
  );
}

/** Detailpagina van één vacature met sollicitatieformulier. */
export function Vacature() {
  const { pathname } = useLocation();
  const v = VACATURE_LIST.find((x) => pathname.replace(/\/?$/, "/") === vacaturePath(x));
  if (!v) return <NotFound />;
  return <VacatureDetail v={v} />;
}

function VacatureDetail({ v }: { v: VacatureType }) {
  const path = vacaturePath(v);
  const description = [v.intro, v.lead, ...v.sections.map((s) => `${s.title} ${(s.items ?? [s.text]).join(" ")}`), v.apply].join(" ");
  useSEO({
    title: v.seo.title,
    description: v.seo.description,
    path,
    breadcrumb: [
      { name: "Vacatures", path: "/vacatures/" },
      { name: v.title, path },
    ],
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "JobPosting",
        title: v.title,
        description,
        datePosted: v.datePosted,
        hiringOrganization: {
          "@type": "Organization",
          name: SITE.name,
          sameAs: `${SITE.url}/`,
          logo: ORGANIZATION.logo,
        },
        jobLocation: {
          "@type": "Place",
          address: ORGANIZATION.address,
        },
        ...(v.employmentType ? { employmentType: v.employmentType } : {}),
        directApply: true,
        url: `${SITE.url}${path}`,
      },
    ],
  });

  return (
    <>
      <section className="pb-20 pt-8 sm:pt-12">
        <div className="wrap">
          <Breadcrumbs
            items={[
              { name: "Vacatures", path: "/vacatures/" },
              { name: v.title, path },
            ]}
          />
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Eyebrow>Vacature</Eyebrow>
              <h1 className="text-display-lg">{v.title}</h1>
              <div className="mt-5">
                <Meta v={v} />
              </div>
              <p className="mt-8 font-display text-[clamp(1.5rem,2.4vw,2rem)] leading-snug text-espresso">{v.intro}</p>
              <p className="mt-4 max-w-prose text-[18px] text-bark">{v.lead}</p>

              <div className="mt-12 space-y-10">
                {v.sections.map((s) => (
                  <section key={s.title}>
                    <h2 className="text-display-md">{s.title}</h2>
                    {s.items && (
                      <ul className="mt-5 space-y-3">
                        {s.items.map((it) => (
                          <li key={it} className="flex gap-3 text-[18px] text-bark">
                            <Check size={20} className="mt-1 shrink-0 text-clay-700" aria-hidden="true" />
                            {it}
                          </li>
                        ))}
                      </ul>
                    )}
                    {s.text && <p className="mt-4 max-w-prose text-[18px] text-bark">{s.text}</p>}
                  </section>
                ))}
              </div>
            </div>

            <aside className="lg:col-span-5 lg:pl-6">
              <div className="rounded-[2rem] bg-espresso p-8 text-cream lg:sticky lg:top-28">
                <Briefcase size={26} className="text-sand" aria-hidden="true" />
                <p className="mt-4 font-display text-[30px] leading-tight">Interesse?</p>
                <p className="mt-3 text-cream/80">{v.apply}</p>
                <a href="#solliciteren" className="btn mt-6 w-full bg-sand text-espresso hover:bg-blush">
                  <Send size={17} aria-hidden="true" /> Solliciteer direct
                </a>
                <p className="mt-6 text-[15px] text-cream/70">
                  Vragen over deze vacature? Vul het{" "}
                  <Link to="/contact/" className="underline underline-offset-4 hover:text-cream">
                    contactformulier
                  </Link>{" "}
                  in.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section id="solliciteren" aria-labelledby="sollicitatie-titel" className="bg-linen py-20 lg:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Solliciteren</Eyebrow>
            <h2 id="sollicitatie-titel" className="text-display-md">
              Solliciteren: {v.title}
            </h2>
            <p className="mt-5 text-[18px] text-bark">{v.apply} Upload ze hieronder of schrijf je motivatie in het tekstvak.</p>
            <Link to="/vacatures/" className="link mt-6 inline-block">
              Alle vacatures
            </Link>
          </div>
          <div className="lg:col-span-8">
            <div className="rounded-[2rem] bg-white p-6 shadow-soft sm:p-10">
              <DynamicForm def={SOLLICITATIE_FORM} consent hidden={{ vacature: v.title }} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
