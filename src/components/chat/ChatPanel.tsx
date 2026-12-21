import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { Link } from "react-router-dom";
import { ArrowUp, Paperclip, Pencil, Phone, X } from "lucide-react";
import { Elephant } from "../ui";
import { SITE } from "../../content/site";
import {
  AANMELD_FORM,
  VOOROVERLEG_FORM,
  type Field,
  type FormDef,
} from "../../content/forms";
import {
  ACTION_LINKS,
  BOT,
  EMERGENCY_LINKS,
  EMERGENCY_RE,
  EMERGENCY_TEXT,
  QUICK_TOPICS,
  SELFHARM_LINKS,
  SELFHARM_RE,
  SELFHARM_TEXT,
  TOPICS,
  type ChatAction,
  type ChatLink,
} from "../../content/chatbot";
import { sendChat, type ChatTurn } from "../../lib/sendChat";
import { answerFor, loadIndex, searchKb, type KbDoc } from "../../lib/kbSearch";
import { sendForm } from "../../lib/sendForm";
import { track } from "../../lib/analytics";

const MAX_TOTAL = 3_000_000; // gelijk aan de limiet van het formulier en contact.php
const ALLOWED = /\.(pdf|docx?|jpe?g|png)$/i;

type SummaryRow = {
  label: string;
  value: string;
  index: number;
  section: string;
};
type Msg = {
  id: number;
  from: "bot" | "user";
  text: string;
  links?: ChatLink[];
  kind?: "emergency" | "divider" | "summary";
  meta?: string;
  rows?: SummaryRow[];
};
type Chip = {
  label: string;
  pick: () => void;
  selected?: boolean;
  primary?: boolean;
  file?: boolean;
};
type InputKind =
  "free" | "text" | "email" | "tel" | "date" | "textarea" | "none";
type Answer = string | string[] | File[];
type Flow = {
  def: FormDef;
  consent: boolean;
  items: { field: Field; section: string; intro?: string; list?: string[] }[];
  idx: number;
  answers: Record<string, Answer>;
  shownSections: Set<string>;
  editing: boolean;
  pending: string[]; // geselecteerde opties bij meerkeuze
  tooLarge: boolean;
};

let nextId = 1;
const GREETING_RE = /^(hoi|hallo|hey|hi|hello|hee|goedemorgen|goedemiddag|goedenavond|dag|salaam|salam)( kena)?[!. ]*$/i;
const THANKS_RE = /^((heel )?(erg )?(bedankt|dankjewel|dank je( wel)?|dank u( wel)?|thanks|thank you|merci)|top|super|fijn|oke|oké|ok)[!. ]*( kena)?[!. ]*$/i;

function valueText(a: Answer | undefined): string {
  if (a === undefined) return "–";
  if (Array.isArray(a)) {
    if (!a.length) return "–";
    return typeof a[0] === "string"
      ? (a as string[]).join(", ")
      : (a as File[]).map((f) => f.name).join(", ");
  }
  return a || "–";
}

function validate(f: Field, v: string): string | null {
  if (!v)
    return "required" in f && f.required
      ? "Dit veld is verplicht. Vul het in of kies Stoppen."
      : null;
  if (f.kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))
    return "Dat lijkt geen geldig e-mailadres. Probeer het nog eens.";
  if (f.kind === "tel" && !/^[+0-9 ()-]{8,20}$/.test(v))
    return "Dat lijkt geen geldig telefoonnummer. Probeer het nog eens.";
  return null;
}

export default function ChatPanel({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [chips, setChips] = useState<Chip[]>([]);
  const [input, setInput] = useState("");
  const [inputKind, setInputKind] = useState<InputKind>("free");
  const [busy, setBusy] = useState(false);
  const flowRef = useRef<Flow | null>(null);
  const history = useRef<ChatTurn[]>([]);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement & HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const started = useRef(false);

  const push = useCallback(
    (m: Omit<Msg, "id">) =>
      setMsgs((list) => [...list, { ...m, id: nextId++ }]),
    [],
  );
  const bot = useCallback(
    (text: string, extra: Partial<Msg> = {}) =>
      push({ from: "bot", text, ...extra }),
    [push],
  );
  const user = useCallback(
    (text: string) => push({ from: "user", text }),
    [push],
  );

  // ---------- Hoofdmenu ----------
  const mainChips = useCallback(() => {
    setInputKind("free");
    setChips([
      {
        label: "Aanmelden vooroverleg",
        pick: () => startFlow("vooroverleg"),
        primary: true,
      },
      {
        label: "Officiële aanmelding",
        pick: () => startFlow("aanmelding"),
        primary: true,
      },
      ...QUICK_TOPICS.map((id) => TOPICS.find((t) => t.id === id)!).map(
        (t) => ({ label: t.label, pick: () => showTopic(t.id) }),
      ),
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const actionChips = (actions: ChatAction[] = []) => {
    const list: Chip[] = [];
    if (actions.includes("vooroverleg"))
      list.push({
        label: "Aanmelden vooroverleg",
        pick: () => startFlow("vooroverleg"),
        primary: true,
      });
    if (actions.includes("aanmelding"))
      list.push({
        label: "Officiële aanmelding",
        pick: () => startFlow("aanmelding"),
        primary: true,
      });
    list.push({
      label: "Menu",
      pick: () => {
        user("Menu");
        bot("Waarmee kan ik je nog meer helpen?");
        mainChips();
      },
    });
    setInputKind("free");
    setChips(list);
  };
  const actionLinks = (actions: ChatAction[] = []) =>
    actions
      .filter((a) => a !== "vooroverleg" && a !== "aanmelding")
      .map((a) => ACTION_LINKS[a]);

  const showTopic = (id: string) => {
    const t = TOPICS.find((x) => x.id === id);
    if (!t) return;
    user(t.label);
    bot(t.text, { links: [...(t.links ?? []), ...actionLinks(t.actions)] });
    actionChips(t.actions);
  };

  useEffect(() => {
    if (open && !started.current) {
      started.current = true;
      bot(BOT.welcome);
      mainChips();
    }
    if (open) {
      void loadIndex();
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open, bot, mainChips]);

  useEffect(() => {
    logRef.current?.scrollTo({
      top: logRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [msgs, busy, chips]);

  // Op mobiel vult de chat het scherm: de pagina erachter niet laten meescrollen.
  useEffect(() => {
    if (!open || window.innerWidth >= 640) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) =>
      e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // ---------- Aanmeldflow ----------
  function startFlow(kind: "vooroverleg" | "aanmelding") {
    const def = kind === "vooroverleg" ? VOOROVERLEG_FORM : AANMELD_FORM;
    user(def.label);
    const items = def.sections.flatMap((s) =>
      s.fields.map((field) => ({
        field,
        section: s.title,
        intro: s.intro,
        list: s.list,
      })),
    );
    flowRef.current = {
      def,
      consent: kind === "aanmelding",
      items,
      idx: 0,
      answers: {},
      shownSections: new Set(),
      editing: false,
      pending: [],
      tooLarge: false,
    };
    if (kind === "vooroverleg") {
      bot(
        `Fijn! Ik stel je ${items.length} korte vragen. Daarna stuur ik je aanvraag naar Kena Zorg en nemen we contact met je op.`,
      );
    } else {
      bot(
        `Dit is de officiële aanmelding. Ik stel je de vragen uit het aanmeldformulier (${items.length} vragen, per onderdeel). Vragen met "optioneel" kun je overslaan, en je kunt altijd stoppen. Let op: Kena Zorg kan alleen zorg verlenen met een geldige zorgindicatie.`,
        {
          links: [
            { label: "Uitsluitingscriteria", to: "/uitsluitingscriteria/" },
            { label: "Liever het formulier", to: "/aanmeldformulier/" },
          ],
        },
      );
    }
    track("chat_flow_start", { form_name: def.label });
    askCurrent();
  }

  function stopFlow() {
    user("Stoppen");
    flowRef.current = null;
    bot(
      "Oké, ik ben gestopt. Er is niets verstuurd. Waarmee kan ik je nog helpen?",
    );
    mainChips();
  }

  function askCurrent() {
    const fl = flowRef.current!;
    const it = fl.items[fl.idx];
    const f = it.field;
    if (it.section && !fl.shownSections.has(it.section)) {
      fl.shownSections.add(it.section);
      bot(it.section, { kind: "divider" });
      if (it.intro)
        bot(`${it.intro}${it.list ? " " + it.list.join(", ") + "." : ""}`);
    }
    const required = "required" in f && f.required;
    const hint = "hint" in f && f.hint ? f.hint : "";
    bot(`${f.label}${required ? "" : " (optioneel)"}`, {
      meta: `Vraag ${fl.idx + 1} van ${fl.items.length}${hint ? ` · ${hint}` : ""}`,
    });
    const stop: Chip = { label: "Stoppen", pick: stopFlow };
    const skip: Chip | null = required
      ? null
      : { label: "Overslaan", pick: () => handleAnswer(null) };

    if (f.kind === "checks") {
      fl.pending = [];
      setInputKind("none");
      renderChecks();
      return;
    }
    if (f.kind === "radio") {
      setInputKind("none");
      setChips([
        ...f.options.map((o) => ({ label: o, pick: () => handleAnswer(o) })),
        ...(skip ? [skip] : []),
        stop,
      ]);
      return;
    }
    if (f.kind === "files") {
      setInputKind("none");
      setChips([
        {
          label: "Bestand kiezen",
          pick: () => fileRef.current?.click(),
          primary: true,
          file: true,
        },
        { label: "Overslaan", pick: () => handleAnswer(null) },
        stop,
      ]);
      return;
    }
    setInputKind(f.kind === "textarea" ? "textarea" : f.kind);
    setChips([...(skip ? [skip] : []), stop]);
    setTimeout(() => inputRef.current?.focus(), 60);
  }

  function renderChecks() {
    const fl = flowRef.current!;
    const f = fl.items[fl.idx].field as Extract<Field, { kind: "checks" }>;
    setChips([
      ...f.options.map((o) => ({
        label: o,
        selected: fl.pending.includes(o),
        pick: () => {
          fl.pending = fl.pending.includes(o)
            ? fl.pending.filter((x) => x !== o)
            : [...fl.pending, o];
          renderChecks();
        },
      })),
      {
        label: fl.pending.length ? `Klaar (${fl.pending.length})` : "Overslaan",
        pick: () => handleAnswer(fl.pending.length ? [...fl.pending] : null),
        primary: true,
      },
      { label: "Stoppen", pick: stopFlow },
    ]);
  }

  function handleAnswer(value: Answer | null) {
    const fl = flowRef.current;
    if (!fl) return;
    const f = fl.items[fl.idx].field;
    if (value === null) {
      user("Overgeslagen");
      delete fl.answers[f.name];
    } else if (
      typeof value === "string" &&
      !value.trim() &&
      !("required" in f && f.required)
    ) {
      user("Overgeslagen");
      delete fl.answers[f.name];
    } else if (typeof value === "string") {
      const err = validate(f, value.trim());
      if (err) {
        bot(err);
        return;
      }
      user(value.trim());
      fl.answers[f.name] = value.trim();
    } else {
      user(valueText(value));
      fl.answers[f.name] = value;
    }
    advance();
  }

  function advance() {
    const fl = flowRef.current!;
    if (fl.editing) {
      fl.editing = false;
      showSummary();
      return;
    }
    fl.idx++;
    if (fl.idx < fl.items.length) {
      askCurrent();
      return;
    }
    if (fl.consent && fl.answers.__akkoord !== "ja") askConsent();
    else showSummary();
  }

  function askConsent() {
    setInputKind("none");
    bot(
      "Ga je akkoord met de verwerking van deze gegevens zoals beschreven in onze privacyverklaring?",
      {
        links: [{ label: "Privacyverklaring", to: "/privacy-verklaring/" }],
      },
    );
    setChips([
      {
        label: "Ik ga akkoord",
        primary: true,
        pick: () => {
          user("Ik ga akkoord");
          flowRef.current!.answers.__akkoord = "ja";
          showSummary();
        },
      },
      { label: "Stoppen", pick: stopFlow },
    ]);
  }

  function showSummary() {
    const fl = flowRef.current!;
    const rows = fl.items
      .map((it, index) => ({
        label: it.field.label,
        value: valueText(fl.answers[it.field.name]),
        index,
        section: it.section,
      }))
      .filter(
        (r) =>
          r.value !== "–" ||
          ("required" in fl.items[r.index].field &&
            (fl.items[r.index].field as { required?: boolean }).required),
      );
    setInputKind("none");
    bot(
      "Dit heb je ingevuld. Klopt alles? Met het potlood pas je een antwoord aan.",
      { kind: "summary", rows },
    );
    setChips([
      { label: "Versturen", pick: submit, primary: true },
      { label: "Stoppen", pick: stopFlow },
    ]);
  }

  function editField(index: number) {
    const fl = flowRef.current;
    if (!fl) return;
    fl.idx = index;
    fl.editing = true;
    askCurrent();
  }

  async function submit() {
    const fl = flowRef.current;
    if (!fl) return;
    user("Versturen");
    setChips([]);
    setBusy(true);
    const fd = new FormData();
    fd.set("form", fl.def.id);
    fd.set("bron", "chatbot");
    fd.set("website", "");
    if (fl.consent) fd.set("akkoord", "ja");
    for (const it of fl.items) {
      const v = fl.answers[it.field.name];
      if (v === undefined) continue;
      if (Array.isArray(v)) {
        for (const x of v) fd.append(`${it.field.name}[]`, x as string | Blob);
      } else fd.set(it.field.name, v);
    }
    const res = await sendForm(fd);
    setBusy(false);
    if (res.ok) {
      track("generate_lead", { form_name: `Chatbot – ${fl.def.label}` });
      const first = String(fl.answers.naam ?? "").split(" ")[0];
      bot(
        `Bedankt${first ? `, ${first}` : ""}! Je ${fl.def.id === "vooroverleg" ? "aanvraag voor een vooroverleg" : "aanmelding"} is verstuurd naar Kena Zorg. Je ontvangt een bevestiging per e-mail en we nemen zo snel mogelijk contact met je op.`,
      );
      if (fl.tooLarge || fl.def.id === "aanmelding") {
        bot(
          `Heb je nog bijlagen die te groot waren of die je later wilt sturen? Mail ze naar ${SITE.email}.`,
          {
            links: [
              { label: `Mail ${SITE.email}`, href: `mailto:${SITE.email}` },
            ],
          },
        );
      }
      flowRef.current = null;
      mainChips();
    } else {
      bot(
        `${res.error} Je antwoorden zijn bewaard, je kunt het opnieuw proberen.`,
        { links: [ACTION_LINKS.bellen, ACTION_LINKS.contact] },
      );
      setChips([
        { label: "Opnieuw versturen", pick: submit, primary: true },
        { label: "Stoppen", pick: stopFlow },
      ]);
    }
  }

  function onFiles(list: FileList | null) {
    const fl = flowRef.current;
    if (!fl || !list?.length) return;
    const f = fl.items[fl.idx].field as Extract<Field, { kind: "files" }>;
    const files = Array.from(list).slice(0, f.max);
    if (files.some((x) => !ALLOWED.test(x.name))) {
      bot(
        "Alleen pdf, Word, jpg of png kunnen worden meegestuurd. Kies een ander bestand of sla deze vraag over.",
      );
      return;
    }
    const other = Object.entries(fl.answers)
      .filter(
        ([k, v]) => k !== f.name && Array.isArray(v) && v[0] instanceof File,
      )
      .reduce(
        (n, [, v]) => n + (v as File[]).reduce((m, x) => m + x.size, 0),
        0,
      );
    const total = other + files.reduce((n, x) => n + x.size, 0);
    if (total > MAX_TOTAL) {
      fl.tooLarge = true;
      bot(
        `Dat is te groot voor de chat: bijlagen mogen samen maximaal 3 MB zijn. Sla deze vraag over en stuur het bestand na de aanmelding naar ${SITE.email}.`,
      );
      return;
    }
    handleAnswer(files);
  }

  // ---------- Vrije vragen ----------
  async function ask(text: string) {
    user(text);
    if (GREETING_RE.test(text.trim())) {
      bot("Hoi! Waarmee kan ik je helpen? Stel gerust je vraag, of kies een onderwerp.");
      mainChips();
      return;
    }
    if (THANKS_RE.test(text.trim())) {
      bot("Graag gedaan! Kan ik je nog ergens anders mee helpen?");
      mainChips();
      return;
    }
    if (SELFHARM_RE.test(text))
      bot(SELFHARM_TEXT, { kind: "emergency", links: SELFHARM_LINKS });
    else if (EMERGENCY_RE.test(text))
      bot(EMERGENCY_TEXT, { kind: "emergency", links: EMERGENCY_LINKS });
    history.current.push({ role: "user", content: text });
    setBusy(true);
    setChips([]);
    const res = await sendChat(history.current);
    setBusy(false);
    if (res.ok) {
      const actions = res.actions.filter(
        (a): a is ChatAction => a in ACTION_LINKS,
      );
      history.current.push({ role: "assistant", content: res.answer });
      bot(res.answer, { links: actionLinks(actions) });
      actionChips(actions);
      track("chat_question", { source: "ai" });
      return;
    }
    // Zonder AI: zoeken in alle tekst van de website.
    const kb = await searchKb(text);
    if (kb.answer) {
      history.current.push({ role: "assistant", content: kb.answer.text });
      bot(kb.answer.text, { links: [...kb.answer.links, ...actionLinks(kb.answer.actions)] });
      actionChips(kb.answer.actions);
      track("chat_question", { source: "website" });
    } else if (kb.suggestions.length) {
      bot(BOT.suggest, { links: [ACTION_LINKS.bellen, ACTION_LINKS.contact] });
      setInputKind("free");
      setChips([
        ...kb.suggestions.map((d) => ({ label: d.label.length > 60 ? d.label.slice(0, 57) + "…" : d.label, pick: () => showDoc(d) })),
        { label: "Menu", pick: () => { user("Menu"); bot("Waarmee kan ik je nog meer helpen?"); mainChips(); } },
      ]);
      track("chat_question", { source: "suggesties" });
    } else {
      bot(BOT.unknown, { links: [ACTION_LINKS.bellen, ACTION_LINKS.contact] });
      actionChips([]);
      track("chat_question", { source: "onbekend" });
    }
  }

  function showDoc(d: KbDoc) {
    user(d.label);
    const a = answerFor(d, d.label);
    history.current.push({ role: "user", content: d.label }, { role: "assistant", content: a.text });
    bot(a.text, { links: [...a.links, ...actionLinks(a.actions)] });
    actionChips(a.actions);
  }

  function submitInput() {
    const v = input.trim();
    if (busy) return;
    if (flowRef.current && inputKind !== "free" && inputKind !== "none") {
      setInput("");
      handleAnswer(v);
      return;
    }
    if (!v) return;
    setInput("");
    void ask(v.slice(0, 1000));
  }

  const onKeyDown = (
    e: KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>,
  ) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitInput();
    }
  };

  const closeOnNarrow = () => {
    if (window.innerWidth < 640) onClose();
  };

  const renderLinks = (links?: ChatLink[]) =>
    links?.length ? (
      <div className="mt-2 flex flex-wrap gap-1.5">
        {links.map((l) =>
          l.to ? (
            <Link
              key={l.label}
              to={l.to}
              onClick={closeOnNarrow}
              className="rounded-full bg-cream px-3 py-1.5 text-[14px] font-semibold text-clay-800 ring-1 ring-clay/30 hover:bg-blush"
            >
              {l.label}
            </Link>
          ) : (
            <a
              key={l.label}
              href={l.href}
              className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-[14px] font-semibold text-clay-800 ring-1 ring-clay/30 hover:bg-blush"
            >
              {l.href?.startsWith("tel:") && (
                <Phone size={13} aria-hidden="true" />
              )}
              {l.label}
            </a>
          ),
        )}
      </div>
    ) : null;

  const placeholder =
    inputKind === "free"
      ? "Stel je vraag…"
      : inputKind === "none"
        ? "Kies hierboven een optie"
        : "Typ je antwoord…";
  const lastBot = [...msgs].reverse().find((m) => m.from === "bot")?.id;

  return (
    <div
      role="dialog"
      aria-label="Chat met Kena, de digitale assistent van Kena Zorg"
      aria-hidden={!open}
      className={`${open ? "flex" : "hidden"} fixed inset-0 z-50 flex-col bg-cream sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(680px,calc(100vh-48px))] sm:w-[410px] sm:overflow-hidden sm:rounded-[1.75rem] sm:shadow-[0_24px_60px_-12px_rgba(56,44,34,.45)]`}
    >
      <header className="flex items-center gap-3 bg-espresso px-4 pb-3 pt-[max(12px,env(safe-area-inset-top))] text-cream">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sand">
          <Elephant color="#382C22" className="w-7" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[24px] leading-none">{BOT.name}</p>
          <p className="mt-0.5 truncate text-[13px] text-cream/70">
            {BOT.subtitle}
          </p>
        </div>
        <a
          href={SITE.phone.href}
          className="grid h-11 w-11 place-items-center rounded-full hover:bg-cream/10"
          aria-label={`Bel Kena Zorg: ${SITE.phone.display}`}
        >
          <Phone size={19} aria-hidden="true" />
        </a>
        <button
          type="button"
          onClick={onClose}
          className="grid h-11 w-11 place-items-center rounded-full hover:bg-cream/10"
          aria-label="Chat sluiten"
        >
          <X size={22} aria-hidden="true" />
        </button>
      </header>

      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
      >
        {msgs.map((m) => {
          if (m.kind === "divider")
            return (
              <p
                key={m.id}
                className="flex items-center gap-3 pt-2 font-display text-[18px] italic text-clay-700"
              >
                <span className="h-px flex-1 bg-clay/30" />
                {m.text}
                <span className="h-px flex-1 bg-clay/30" />
              </p>
            );
          if (m.from === "user")
            return (
              <div key={m.id} className="flex justify-end">
                <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-[1.25rem] rounded-br-md bg-clay-700 px-4 py-2.5 text-[15px] text-white">
                  {m.text}
                </p>
              </div>
            );
          return (
            <div key={m.id} className="flex items-end gap-2">
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sand ${m.id === lastBot ? "" : "invisible"}`}
                aria-hidden="true"
              >
                <Elephant color="#382C22" className="w-5" />
              </span>
              <div
                className={`max-w-[85%] rounded-[1.25rem] rounded-bl-md px-4 py-2.5 text-[15px] leading-relaxed ${
                  m.kind === "emergency"
                    ? "bg-[#FBEDEA] text-[#5E1B12] ring-1 ring-[#9B2C1F]/30"
                    : "bg-white text-espresso shadow-[0_1px_2px_rgba(56,44,34,.08)]"
                }`}
              >
                <p className="whitespace-pre-wrap">{m.text}</p>
                {m.meta && (
                  <p className="mt-1 text-[12.5px] text-taupe">{m.meta}</p>
                )}
                {m.rows && (
                  <dl className="mt-2 text-[14px] [&_div.flex]:border-t [&_div.flex]:border-espresso/10">
                    {m.rows.map((r, i) => (
                      <div key={r.index}>
                        {r.section && r.section !== m.rows![i - 1]?.section && (
                          <p className="pb-1 pt-3 font-display text-[17px] italic text-clay-700">
                            {r.section}
                          </p>
                        )}
                        <div className="flex items-start gap-2 py-2">
                          <div className="min-w-0 flex-1">
                            <dt className="text-taupe">{r.label}</dt>
                            <dd className="break-words font-medium">
                              {r.value}
                            </dd>
                          </div>
                          <button
                            type="button"
                            onClick={() => editField(r.index)}
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-clay-700 hover:bg-linen"
                            aria-label={`Wijzig: ${r.section ? r.section + ", " : ""}${r.label}`}
                          >
                            <Pencil size={15} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </dl>
                )}
                {renderLinks(m.links)}
              </div>
            </div>
          );
        })}
        {busy && (
          <div className="flex items-end gap-2" aria-label="Kena typt">
            <span
              className="grid h-8 w-8 place-items-center rounded-full bg-sand"
              aria-hidden="true"
            >
              <Elephant color="#382C22" className="w-5" />
            </span>
            <span className="flex gap-1 rounded-[1.25rem] rounded-bl-md bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(56,44,34,.08)]">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-2 w-2 animate-bounce rounded-full bg-sand"
                  style={{ animationDelay: `${i * 120}ms` }}
                />
              ))}
            </span>
          </div>
        )}
        {!busy && chips.length > 0 && (
          <div className="flex flex-wrap gap-2 pl-10 pt-1">
            {chips.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={c.pick}
                aria-pressed={c.selected ?? undefined}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-2 text-left text-[14px] font-semibold transition-colors ${
                  c.primary
                    ? "bg-espresso text-cream hover:bg-bark"
                    : c.selected
                      ? "bg-clay-700 text-white"
                      : "bg-white text-espresso ring-1 ring-espresso/15 hover:bg-linen"
                }`}
              >
                {c.file && <Paperclip size={14} aria-hidden="true" />}
                {c.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        className="hidden"
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
        multiple
        onChange={(e) => {
          onFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitInput();
        }}
        className="border-t border-espresso/10 bg-white px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5"
      >
        <div className="flex items-end gap-2">
          <label htmlFor="kena-chat-input" className="sr-only">
            {placeholder}
          </label>
          {inputKind === "free" ||
          inputKind === "textarea" ||
          inputKind === "none" ? (
            <textarea
              id="kena-chat-input"
              ref={inputRef}
              rows={inputKind === "textarea" ? 3 : 1}
              value={input}
              disabled={inputKind === "none" || busy}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              maxLength={inputKind === "textarea" ? 5000 : 1000}
              placeholder={placeholder}
              className="max-h-32 min-h-[44px] flex-1 resize-none rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 text-[16px] focus:border-clay-700 focus:outline-none disabled:opacity-60"
            />
          ) : (
            <input
              id="kena-chat-input"
              ref={inputRef}
              type={inputKind}
              value={input}
              disabled={busy}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              maxLength={200}
              inputMode={
                inputKind === "tel"
                  ? "tel"
                  : inputKind === "email"
                    ? "email"
                    : undefined
              }
              autoComplete={
                inputKind === "email"
                  ? "email"
                  : inputKind === "tel"
                    ? "tel"
                    : "off"
              }
              placeholder={placeholder}
              className="min-h-[44px] flex-1 rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 text-[16px] focus:border-clay-700 focus:outline-none"
            />
          )}
          <button
            type="submit"
            disabled={busy || inputKind === "none"}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-clay-700 text-white hover:bg-clay-800 disabled:opacity-40"
            aria-label="Versturen"
          >
            <ArrowUp size={20} aria-hidden="true" />
          </button>
        </div>
        <p className="mt-2 px-1 text-[12px] leading-snug text-taupe">
          {BOT.privacyNote}{" "}
          <Link
            to="/privacy-verklaring/"
            onClick={closeOnNarrow}
            className="underline underline-offset-2"
          >
            Privacy
          </Link>{" "}
          ·{" "}
          <Link
            to="/contact/"
            onClick={closeOnNarrow}
            className="underline underline-offset-2"
          >
            Contactformulier
          </Link>
        </p>
      </form>
    </div>
  );
}
