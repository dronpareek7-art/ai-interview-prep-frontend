import SubmittedDetails from "./SubmittedDetails";
import Accordion from "./Accordion";
import Ring from "./Ring";
import ResumeDownload from "./ResumeDownload";
import "../style/report.scss";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, CodeXml, Copy, MessageSquare, Navigation, PartyPopper } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

// Progress (practiced questions, finished study tasks) survives refreshes
function useProgress(report) {
  const key = useMemo(() => {
    const s = (report.technicalQuestions[0]?.question ?? "") + report.matchScore + report.preparationPlan.length;
    let h = 0;
    for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
    return "peakprep-progress:" + h;
  }, [report]);
  const [done, setDone] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) || {};
    } catch {
      return {};
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(done));
    } catch {
      /* storage unavailable: progress lasts for this visit only */
    }
  }, [key, done]);
  const toggle = (k) =>
    setDone((o) => {
      const n = { ...o };
      if (n[k]) delete n[k];
      else n[k] = 1;
      return n;
    });
  return [done, toggle];
}

const frac = (n) => n - Math.floor(n); // deterministic spread, keeps render pure

function Confetti() {
  const bits = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        x: (frac(i * 0.618) - 0.5) * 520,
        y: -120 - frac(i * 0.381) * 220,
        r: frac(i * 0.754) * 540 - 270,
        c: ["#ff9d47", "#08665b", "#ffd29c", "#3fb58f", "#cf591e"][i % 5],
        d: frac(i * 0.29) * 0.2,
      })),
    [],
  );
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((b, i) => (
        <motion.i
          key={i}
          style={{ background: b.c }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: b.x, y: [0, b.y, 260], opacity: [1, 1, 0], rotate: b.r }}
          transition={{ duration: 1.6, delay: b.d, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

function CopyButton({ text }) {
  const [ok, setOk] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setOk(true);
      setTimeout(() => setOk(false), 1600);
    } catch {
      /* clipboard blocked */
    }
  }
  return (
    <button className="btn btn-ghost sm" onClick={copy}>
      {ok ? <Check /> : <Copy />}
      {ok ? "Copied" : "Copy answer"}
    </button>
  );
}

const LEVEL = { low: 1, medium: 2, high: 3 };
const verdict = (s) =>
  s == null ? "Your match" : s >= 80 ? "Strong match" : s >= 60 ? "Solid foundation" : "Room to grow";
const momentum = (p) =>
  p === 100 ? "Interview ready. Nice work." : p >= 60 ? "Almost there, keep going." : p >= 25 ? "Good momentum." : "Start with one question.";

const SECTIONS = [
  ["technical", "Technical questions", CodeXml],
  ["behavioral", "Behavioral questions", MessageSquare],
  ["plan", "Road map", Navigation],
];

export default function Report({ report, reset }) {
  const [section, setSection] = useState("technical");
  const [open, setOpen] = useState({ "q:Technical0": true });
  const [done, toggle] = useProgress(report);
  const flip = (k) => setOpen((o) => ({ ...o, [k]: !o[k] }));
  const reduced = useReducedMotion();
  const groups = {
    Technical: report.technicalQuestions,
    Behavioral: report.behavioralQuestions,
  };
  const totalQ = groups.Technical.length + groups.Behavioral.length;
  const totalT = report.preparationPlan.reduce((n, d) => n + d.tasks.length, 0);
  const total = totalQ + totalT;
  const count = Object.keys(done).length;
  const pct = total ? Math.round((Math.min(count, total) / total) * 100) : 0;

  const [party, setParty] = useState(false);
  const prev = useRef(pct);
  useEffect(() => {
    if (prev.current < 100 && pct === 100 && !reduced) {
      setParty(true);
      setTimeout(() => setParty(false), 2200);
    }
    prev.current = pct;
  }, [pct, reduced]);

  const [, title] = SECTIONS.find(([id]) => id === section);
  const category = section === "behavioral" ? "Behavioral" : "Technical";
  const list = section === "plan" ? report.preparationPlan : groups[category];
  const score = report.matchScore;

  return (
    <section className="report">
      <button className="btn btn-ghost back" onClick={reset}>
        <ArrowLeft />
        New report
      </button>

      <div className="rp">
        <nav className="rp-nav" aria-label="Report sections">
          <h3>Sections</h3>
          {SECTIONS.map(([id, label, Icon]) => (
            <button key={id} aria-current={section === id ? "page" : undefined} onClick={() => setSection(id)}>
              <Icon aria-hidden="true" />
              {label}
            </button>
          ))}
          <ResumeDownload key={report._id} id={report._id} />
        </nav>

        <div className="rp-main">
          <header>
            <h2>{title}</h2>
            <span className="rp-count">
              {list.length} {section === "plan" ? "days" : "questions"}
            </span>
          </header>
          {!list.length && <p>Nothing here for this report.</p>}

          {section !== "plan" &&
            list.map((item, i) => {
              const k = "q:" + category + i;
              return (
                <Accordion key={k} open={!!open[k]} onToggle={() => flip(k)} done={!!done[k]} badge={done[k] ? <Check /> : "Q" + (i + 1)} title={item.question}>
                  <strong className="tag why">Intention</strong>
                  <p>{item.intention}</p>
                  <strong className="tag ans">Model answer</strong>
                  <p>{item.answer}</p>
                  <div className="acc-actions">
                    <button className={"btn sm " + (done[k] ? "btn-primary" : "btn-soft")} onClick={() => toggle(k)}>
                      <Check />
                      {done[k] ? "Practiced" : "Mark as practiced"}
                    </button>
                    <CopyButton text={item.answer} />
                  </div>
                </Accordion>
              );
            })}

          {section === "plan" && (
            <ol className="rp-road">
              {list.map(({ day, focus, tasks }) => (
                <li key={day} className={tasks.length && tasks.every((_, i) => done[`t:${day}:${i}`]) ? "done" : ""}>
                  <h4>
                    <span>Day {day}</span>
                    {focus}
                  </h4>
                  {tasks.map((task, i) => (
                    <label key={i} className="task">
                      <input type="checkbox" checked={!!done[`t:${day}:${i}`]} onChange={() => toggle(`t:${day}:${i}`)} />
                      <span className="box" aria-hidden="true">
                        <Check />
                      </span>
                      <span className="txt">{task}</span>
                    </label>
                  ))}
                </li>
              ))}
            </ol>
          )}
        </div>

        <aside className="rp-side">
          <div className="rp-score">
            <h3>Match score</h3>
            <Ring value={score ?? 0} size={112} stroke={8} color="var(--green)" label={`Role match ${score ?? 0}%`}>
              {score == null ? "—" : undefined}
            </Ring>
            <p>{verdict(score)}</p>
            <AnimatePresence>{party && <Confetti />}</AnimatePresence>
          </div>

          <div>
            <h3>Skill gaps</h3>
            {!report.skillGaps.length && <p>No skill gaps found.</p>}
            <ul className="rp-gaps">
              {report.skillGaps.map(({ skill, severity }, i) => (
                <li key={i} className={String(severity).toLowerCase()}>
                  {skill}
                  <small>{severity}</small>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3>Prep progress</h3>
            <div className="rp-bar" role="progressbar" aria-label="Prep progress" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <i style={{ width: pct + "%" }} />
            </div>
            <p>
              {count} of {total} done. {momentum(pct)}
            </p>
            {party && (
              <p>
                <PartyPopper aria-hidden="true" /> Everything done
              </p>
            )}
          </div>
        </aside>
      </div>
      {/* <SubmittedDetails report={report} /> */}
    </section>
  );
}
