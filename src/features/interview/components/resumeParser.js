// Turns the plain text extracted from a PDF resume into structured sections.
const HEADING =
  /^(?:(?:professional |career |profile )?summary|objective|(?:technical |core |key )?skills|(?:work |professional |relevant )?experience|(?:personal |key |academic )?projects|education|certifications?|achievements|languages|interests|awards|training)\s*:?$/i;
const isHeading = (l) => HEADING.test(l) && /^[A-Z]/.test(l); // lowercase "projects" is a wrapped word, not a heading
const MONTH = "(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\\.?";
const DATE = new RegExp(
  `(?:${MONTH}\\s+)?(?:19|20)\\d{2}\\s*[—–-]\\s*(?:(?:${MONTH}\\s+)?(?:19|20)\\d{2}|Present)`,
  "i",
);
const SEP = /\s+[|I•·]\s+|\s*\|\s*/;

export const wordCount = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);

function cleanLines(text) {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !/^[–-]?\s*\d+\s+of\s+\d+\s*[–-]?$/i.test(l));
}

// PDF text wraps mid-sentence; glue those fragments back together
function mergeWrapped(lines) {
  const out = [];
  for (const line of lines) {
    const prev = out.at(-1);
    if (prev && isHeading(prev)) out.push(line);
    else if (prev && /-$/.test(prev) && /^[a-z]/.test(line)) out[out.length - 1] = prev + line;
    else if (prev && /^[a-z([]/.test(line)) out[out.length - 1] = prev + " " + line;
    else if (prev && prev.length >= 70 && !/[.!?:\]]$/.test(prev) && line.length <= 25 && /[.]$/.test(line))
      out[out.length - 1] = prev + " " + line;
    else out.push(line);
  }
  return out;
}

const isTitle = (line, next) =>
  line.length <= 90 && !/[.!?]$/.test(line) && (DATE.test(line) || !!next);

function splitEntries(items, perLine) {
  const entries = [];
  let cur = null;
  items.forEach((line, i) => {
    const title = perLine || isTitle(line, items[i + 1]);
    if (title) {
      if (!cur || cur.bullets.length || perLine || cur.titles.length >= 2) {
        cur = { titles: [], bullets: [], date: "" };
        entries.push(cur);
      }
      if (/In Progress\s*Present/i.test(line) && !cur.date) cur.date = "In progress";
      const m = line.match(DATE);
      if (m && !cur.date) cur.date = m[0].replace(/\s*[—–-]\s*/, " — ");
      const text = line.replace(/In Progress\s*Present/i, "").replace(/\s+I\s+/g, " · ").replace(DATE, "").replace(/\s*[|,·-]\s*$/, "").replace(/\s{2,}/g, " ").trim();
      if (text) cur.titles.push(text);
    } else {
      if (!cur) {
        cur = { titles: [], bullets: [], date: "" };
        entries.push(cur);
      }
      cur.bullets.push(line);
    }
  });
  return entries;
}

export function parseResume(text) {
  const lines = cleanLines(text);
  const first = lines.findIndex(isHeading);
  const headLines = first === -1 ? lines.slice(0, 3) : lines.slice(0, first);
  const body = first === -1 ? lines.slice(3) : lines.slice(first);

  const [name = "", ...rest] = headLines;
  const headline = rest[0] && !/@|\+?\d{8,}/.test(rest[0]) ? rest.shift() : "";
  const contacts = rest.join(" | ").split(SEP).map((s) => s.trim()).filter(Boolean);

  const sections = [];
  let cur = null;
  for (const line of body) {
    if (isHeading(line)) {
      cur = { title: line.replace(/:$/, ""), raw: [] };
      sections.push(cur);
    } else if (cur) cur.raw.push(line);
  }

  const parsed = sections.map((s) => {
    const key = s.title.toLowerCase();
    const items = mergeWrapped(s.raw);
    if (/skill/.test(key)) {
      const groups = items.map((l) => {
        const m = l.match(/^([^:]{2,40})\s*:\s*(.+)$/);
        return m
          ? { label: m[1].trim(), items: m[2].split(/\s*[,|]\s*/).map((x) => x.trim()).filter(Boolean) }
          : { label: "", items: l.split(/\s*[,|]\s*/).filter(Boolean) };
      });
      return { kind: "skills", title: s.title, groups };
    }
    if (/experience|project|training/.test(key)) return { kind: "entries", title: s.title, entries: splitEntries(items, false) };
    if (/education|certification|award|achievement/.test(key)) return { kind: "entries", title: s.title, entries: splitEntries(items, true) };
    return { kind: "text", title: s.title, items };
  });

  const skills = [
    ...new Set(parsed.filter((s) => s.kind === "skills").flatMap((s) => s.groups.flatMap((g) => g.items))),
  ];
  return { name, headline: headline ? headline.split(SEP).map((x) => x.trim()).filter(Boolean) : [], contacts, sections: parsed, skills };
}

// Does the job post mention this skill? (word-ish match, case-insensitive)
export function mentions(jd, skill) {
  if (!jd || skill.length < 2) return false;
  const esc = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^a-z0-9])${esc}(?:$|[^a-z0-9])`, "i").test(jd);
}
