import { useRef, useState, type KeyboardEvent } from "react";
import { AANBOD } from "../content/site";
import { Elephant } from "./ui";

/** Signature op de aanbodpagina: het pad van fase 1 naar 3, met een olifant die meegroeit. */
export function PhasePath() {
  const phases = AANBOD.wonen.phases;
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const n = (i + dir + phases.length) % phases.length;
    setActive(n);
    tabs.current[n]?.focus();
  };
  const p = phases[active];

  return (
    <div className="mt-14">
      <div className="relative">
        <div aria-hidden="true" className="absolute left-[16.6%] right-[16.6%] top-[calc(50%-1px)] hidden border-t-2 border-dashed border-clay/50 sm:block" />
        <div role="tablist" aria-label="Fases beschermd en begeleid wonen" className="relative grid grid-cols-3 gap-2 sm:gap-6">
          {phases.map((ph, i) => (
            <button
              key={ph.n}
              ref={(el) => (tabs.current[i] = el)}
              role="tab"
              id={`fase-tab-${ph.n}`}
              aria-selected={active === i}
              aria-controls="fase-panel"
              tabIndex={active === i ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={(e) => onKey(e, i)}
              className={`group relative flex flex-col items-center rounded-[1.75rem] px-2 py-5 text-center transition-colors sm:px-4 ${
                active === i ? "bg-espresso text-cream" : "bg-cream text-espresso hover:bg-blush/60"
              }`}
            >
              <span className="grid h-20 items-end sm:h-24">
                <Elephant
                  color={active === i ? "#CEA893" : undefined}
                  className={["w-12 sm:w-14", "w-16 sm:w-[4.5rem]", "w-20 sm:w-24"][i]}
                />
              </span>
              <span className={`mt-3 font-display text-[22px] italic ${active === i ? "text-sand" : "text-clay-700"}`}>
                Fase {ph.n}
              </span>
              <span className="mt-1 hidden text-[16px] font-semibold leading-tight sm:block">{ph.short}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        id="fase-panel"
        role="tabpanel"
        aria-labelledby={`fase-tab-${p.n}`}
        tabIndex={0}
        className="mt-6 grid gap-6 rounded-[2rem] bg-white p-6 shadow-soft sm:p-10 lg:grid-cols-12"
      >
        <div className="lg:col-span-4">
          <p className="font-display text-[22px] italic text-clay-700">Fase {p.n}</p>
          <h3 className="mt-1 text-[38px] leading-[1.05]">{p.title}</h3>
          <p className="mt-1 text-[18px] font-semibold text-bark">{p.sub}</p>
        </div>
        <p className="text-[18px] leading-relaxed text-bark lg:col-span-8">{p.text}</p>
      </div>
    </div>
  );
}

