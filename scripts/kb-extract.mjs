// Haalt bij de build alle leesbare tekst uit de gerenderde pagina's en knipt die in stukjes
// (per kop en per veelgestelde vraag). Zo kent chatbot Kena altijd precies wat er op de site staat.
import { parse } from "node-html-parser";

const SKIP = new Set(["script", "style", "svg", "form", "nav", "button", "img", "picture", "noscript", "iframe", "a", "label", "select", "input", "textarea"]);
const BLOCK = new Set(["p", "li", "dd", "dt", "blockquote", "figcaption", "address", "td", "th"]);
const HEAD = new Set(["h1", "h2", "h3", "h4"]);

const clean = (s) =>
  s
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:!?)])/g, "$1")
    .trim();
// Blokken die alleen naar andere pagina's verwijzen, voegen niets toe.
const SKIP_HEADINGS = [/^Meer jeugdhulp/i];
const SKIP_TEXT = [/^Staat je vraag er niet tussen\?/i];
const words = (s) => s.split(" ").filter(Boolean).length;

/** @returns {{p:string,u:string,h:string,q?:string,t:string}[]} */
export function extractChunks(appHtml, path) {
  // Spatie tussen aangrenzende elementen, anders plakken woorden aan elkaar ("Bel ons085-…").
  const root = parse(appHtml.replace(/<br\s*\/?>/gi, " ").replace(/>\s*</g, "> <"));
  const main = root.querySelector("main");
  if (!main) return [];
  const pageTitle = clean(main.querySelector("h1")?.text ?? "");
  const out = [];
  let cur = { h: pageTitle, t: [] };
  const flush = () => {
    const t = clean(cur.t.join(" "));
    const skip = SKIP_HEADINGS.some((r) => r.test(cur.h)) || SKIP_TEXT.some((r) => r.test(t));
    if (t && words(t) >= 8 && !skip) out.push({ p: pageTitle, u: path, h: cur.h || pageTitle, t });
    cur = { h: cur.h, t: [] };
  };

  const walk = (node) => {
    for (const el of node.childNodes) {
      if (el.nodeType === 3) {
        const s = clean(el.text);
        if (words(s) >= 5) cur.t.push(s);
        continue;
      }
      if (el.nodeType !== 1) continue;
      const tag = el.rawTagName?.toLowerCase();
      if (!tag || SKIP.has(tag) || el.getAttribute("aria-hidden") === "true") continue;
      if (HEAD.has(tag)) {
        flush();
        cur.h = clean(el.text);
        continue;
      }
      if (tag === "details") {
        const summary = el.querySelector("summary");
        const q = clean(summary?.text ?? "");
        summary?.remove();
        const a = clean(el.structuredText.replace(/\n+/g, " "));
        if (q && a) out.push({ p: pageTitle, u: path, h: cur.h || pageTitle, q, t: a });
        continue;
      }
      if (BLOCK.has(tag)) {
        // Een losse knop- of label-regel (zoals "Meer informatie") telt niet mee.
        // Regels binnen een blok (bijv. titel + tekst in een kaartje) netjes aan elkaar zetten.
        const lines = el.structuredText.split("\n").map(clean).filter(Boolean);
        const s = lines.map((l, i) => (/[.!?:]$/.test(l) ? l : l + (i < lines.length - 1 && words(l) < 6 ? ":" : "."))).join(" ");
        if (words(s) >= 4 || (tag === "li" && words(s) >= 2)) cur.t.push(s);
        continue;
      }
      walk(el);
    }
  };
  walk(main);
  flush();
  return out;
}

/** Samenvoegen zonder dubbele blokken (zoals het contactblok onderaan veel pagina's). */
export function dedupe(chunks) {
  const seen = new Set();
  return chunks.filter((c) => {
    const key = (c.q ?? "") + "|" + c.t.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Platte tekst voor de AI (api/_kb.txt). */
export function chunksToText(base, chunks) {
  const pages = new Map();
  for (const c of chunks) {
    const k = `${c.p} (${c.u})`;
    if (!pages.has(k)) pages.set(k, []);
    pages.get(k).push(c);
  }
  const parts = [base];
  for (const [title, list] of pages) {
    const lines = [`# Pagina: ${title}`];
    let lastH = "";
    for (const c of list) {
      if (c.q) {
        lines.push(`V: ${c.q}\nA: ${c.t}`);
        continue;
      }
      if (c.h !== lastH && c.h !== c.p) lines.push(`## ${c.h}`);
      lastH = c.h;
      lines.push(c.t);
    }
    parts.push(lines.join("\n"));
  }
  return parts.join("\n\n");
}
