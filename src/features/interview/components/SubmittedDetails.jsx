import { useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  FileText,
  UserRound,
  Mail,
  Phone,
  MapPin,
  Link as LinkIcon,
  Sparkles,
  CodeXml,
  Layers,
  GraduationCap,
  Check,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { parseResume, mentions, wordCount } from "./resumeParser";
import "../style/submitted.scss";

const heading = /^(?:(?:professional |career |profile )?summary|objective|(?:technical |core |key )?skills|(?:work |professional |relevant )?experience|(?:personal |key )?projects|education|certifications?|achievements|languages|interests|awards|(?:key )?responsibilities|(?:preferred |minimum )?qualifications|requirements|benefits|about us|about the role):?$/i;
const bullet = /^(?:[-*•▪●]|\d+[.)])\s+/;

// Plain readable blocks for the job description and the "about you" text
function Prose({ text }) {
  const blocks = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (bullet.test(line)) {
      if (blocks.at(-1)?.type !== "list") blocks.push({ type: "list", items: [] });
      blocks.at(-1).items.push(line.replace(bullet, ""));
    } else if (heading.test(line) || /^#{1,4}\s/.test(line)) {
      blocks.push({ type: "heading", text: line.replace(/^#{1,4}\s+/, "").replace(/:$/, "") });
    } else blocks.push({ type: "line", text: line });
  }
  return (
    <div className="prose">
      {blocks.map((b, i) =>
        b.type === "heading" ? (
          <h3 key={i}>{b.text}</h3>
        ) : b.type === "list" ? (
          <ul key={i}>{b.items.map((t, j) => <li key={j}>{t}</li>)}</ul>
        ) : (
          <p key={i}>{b.text}</p>
        ),
      )}
    </div>
  );
}

const contactIcon = (t) =>
  /@/.test(t) ? Mail : /\d{8,}|\+\d/.test(t.replace(/\s/g, "")) ? Phone : /github|linkedin|portfolio|http|www\./i.test(t) ? LinkIcon : MapPin;

const sectionIcon = (title) => {
  const k = title.toLowerCase();
  return /skill/.test(k) ? CodeXml : /experience/.test(k) ? BriefcaseBusiness : /project/.test(k) ? Layers : /educat/.test(k) ? GraduationCap : /summary|objective/.test(k) ? Sparkles : FileText;
};

function ResumeView({ text, jd }) {
  const r = useMemo(() => parseResume(text), [text]);
  const [highlight, setHighlight] = useState(true);
  // const matched = r.skills.filter((s) => mentions(jd, s));
  // const tiles = [
  //   [r.skills.length, "skills found"],
  //   [jd ? `${matched.length}/${r.skills.length}` : "—", "skills in the job post"],
  //   [r.sections.length, "sections"],
  //   [wordCount(text), "words"],
  // ];
  return (
    <div className="resume">
      <header className="id-card">
        <h3>{r.name || "Your resume"}</h3>
        {!!r.headline.length && (
          <div className="tags">
            {r.headline.map((h) => <span key={h}>{h}</span>)}
          </div>
        )}
        {!!r.contacts.length && (
          <ul className="contacts">
            {r.contacts.map((c) => {
              const Icon = contactIcon(c);
              return (
                <li key={c}>
                  <Icon aria-hidden="true" />
                  {c}
                </li>
              );
            })}
          </ul>
        )}
      </header>

      {/* <div className="tiles">
        {tiles.map(([n, label]) => (
          <div key={label}>
            <b>{n}</b>
            <span>{label}</span>
          </div>
        ))}
      </div> */}

      {r.sections.map((s, i) => {
        const Icon = sectionIcon(s.title);
        return (
          <section className="rs" key={s.title + i} style={{ "--i": i }}>
            <h4>
              <Icon aria-hidden="true" />
              {s.title.toLowerCase().replace(/^./, (c) => c.toUpperCase())}
              {s.kind === "skills" && jd && (
                <button
                  type="button"
                  className={"toggle" + (highlight ? " on" : "")}
                  aria-pressed={highlight}
                  onClick={() => setHighlight(!highlight)}
                >
                  <Check aria-hidden="true" /> Highlight job matches
                </button>
              )}
            </h4>
            {s.kind === "text" && s.items.map((t, j) => <p key={j}>{t}</p>)}
            {s.kind === "skills" &&
              s.groups.map((g, j) => (
                <div className="skill-row" key={j}>
                  {g.label && <span className="sk-label">{g.label}</span>}
                  <div className="chips">
                    {g.items.map((it) => (
                      <span key={it} className={highlight && mentions(jd, it) ? "chip hit" : "chip"}>
                        {it}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            {s.kind === "entries" && (
              <div className="timeline">
                {s.entries.map((e, j) => (
                  <article className="entry" key={j}>
                    <div className="e-head">
                      {!!e.titles.length && (
                        <div>
                          <strong>{e.titles[0]}</strong>
                          {e.titles[1] && <span>{e.titles[1]}</span>}
                        </div>
                      )}
                      {e.date && <time>{e.date}</time>}
                    </div>
                    {!!e.bullets.length && <ul>{e.bullets.map((b, k) => <li key={k}>{b}</li>)}</ul>}
                  </article>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

export default function SubmittedDetails({ report }) {
  const tabs = [
    ["Resume", FileText, report.resume],
    ["Job description", BriefcaseBusiness, report.jobDescription],
    ["About you", UserRound, report.selfDescription],
  ].filter((t) => t[2]?.trim());
  const [tab, setTab] = useState(tabs[0]?.[0]);
  if (!tabs.length) return null;
  const [name, , text] = tabs.find((t) => t[0] === tab) ?? tabs[0];

  return (
    <section className="panel submitted">
      <div className="sub-top">
        <h2>Submitted details</h2>
        <nav className="tabs" role="tablist">
          {tabs.map(([n, Icon]) => (
            <button key={n} role="tab" aria-selected={name === n} onClick={() => setTab(n)}>
              {name === n && <motion.span layoutId="sub-pill" className="pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <span className="t">
                <Icon aria-hidden="true" /> {n}
              </span>
            </button>
          ))}
        </nav>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          {name === "Resume" ? <ResumeView text={text} jd={report.jobDescription ?? ""} /> : <Prose text={text} />}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
