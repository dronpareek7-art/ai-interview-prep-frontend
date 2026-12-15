import SubmittedDetails from "./SubmittedDetails";
import Accordion from "./Accordion";
import Ring from "./Ring";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, Copy, PartyPopper } from "lucide-react";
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

export default function Report({ report, reset }) {
  const [category, select] = useState("Technical");
  const [openQ, setOpenQ] = useState(null);
  const [openDay, setOpenDay] = useState(report.preparationPlan[0]?.day ?? null);
  const [done, toggle] = useProgress(report);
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

  return (
    <section className="report">
      <button className="btn btn-ghost back" onClick={reset}>
        <ArrowLeft />
        Edit inputs
      </button>

      <motion.div
        className="summary"
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <Ring value={report.matchScore ?? 0} size={116} stroke={10} track="#2f5e59" color="#ffb577" label={`Role match ${report.matchScore ?? 0}%`}>
          {report.matchScore == null ? "—" : undefined}
        </Ring>
        <div className="sum-text">
          <small>Role match · {verdict(report.matchScore)}</small>
          <h1>Your interview report</h1>
          <p>
            {totalQ} questions · {report.skillGaps.length} skill gaps · {report.preparationPlan.length} study days
          </p>
        </div>
        <div className="progress-card">
          <div className="pc-top">
            <span>Prep progress</span>
            <b>{count}/{total}</b>
          </div>
          <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <motion.i animate={{ width: pct + "%" }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
          </div>
          <span className="pc-note">{momentum(pct)}</span>
        </div>
        <AnimatePresence>{party && <Confetti />}</AnimatePresence>
        {party && (
          <span className="party">
            <PartyPopper /> Everything done
          </span>
        )}
      </motion.div>

      <div className="columns">
        <section className="panel">
          <h2>Practice questions</h2>
          <nav className="tabs" role="tablist">
            {Object.keys(groups).map((name) => (
              <button
                key={name}
                role="tab"
                aria-selected={category === name}
                onClick={() => {
                  select(name);
                  setOpenQ(null);
                }}
              >
                {category === name && <motion.span layoutId="tab-pill" className="pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <span className="t">
                  {name} ({groups[name].length})
                </span>
              </button>
            ))}
          </nav>
          {!groups[category].length && <p>No questions in this category.</p>}
          {groups[category].map((item, i) => {
            const k = "q:" + category + i;
            return (
              <Accordion
                key={category + i}
                open={openQ === i}
                onToggle={() => setOpenQ(openQ === i ? null : i)}
                done={!!done[k]}
                badge={done[k] ? <Check /> : i + 1}
                title={item.question}
              >
                <strong>What they’re looking for</strong>
                <p>{item.intention}</p>
                <strong>Suggested answer</strong>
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
        </section>

        <aside>
          <section className="panel">
            <h2>Skill gaps</h2>
            {!report.skillGaps.length && <p>No skill gaps identified.</p>}
            {report.skillGaps.map(({ skill, severity }, i) => {
              const sev = String(severity).toLowerCase();
              return (
                <div className="gap" key={i}>
                  <span>{skill}</span>
                  <span className={"sev " + sev}>
                    <span className="segs" aria-hidden="true">
                      {[1, 2, 3].map((n) => (
                        <i key={n} className={n <= (LEVEL[sev] ?? 1) ? "on" : ""} />
                      ))}
                    </span>
                    <small>{severity}</small>
                  </span>
                </div>
              );
            })}
          </section>

          <section className="panel">
            <h2>Preparation plan</h2>
            {!report.preparationPlan.length && <p>No study days returned.</p>}
            {report.preparationPlan.map(({ day, focus, tasks }) => {
              const n = tasks.filter((_, i) => done[`t:${day}:${i}`]).length;
              const all = tasks.length > 0 && n === tasks.length;
              return (
                <Accordion
                  key={day}
                  open={openDay === day}
                  onToggle={() => setOpenDay(openDay === day ? null : day)}
                  done={all}
                  badge={all ? <Check /> : day}
                  title={<>Day {day} · {focus}</>}
                  meta={<small className="frac">{n}/{tasks.length}</small>}
                >
                  {tasks.map((task, i) => (
                    <label key={i} className="task">
                      <input type="checkbox" checked={!!done[`t:${day}:${i}`]} onChange={() => toggle(`t:${day}:${i}`)} />
                      <span className="box" aria-hidden="true">
                        <Check />
                      </span>
                      <span className="txt">{task}</span>
                    </label>
                  ))}
                </Accordion>
              );
            })}
          </section>
        </aside>
      </div>
      <SubmittedDetails report={report} />
    </section>
  );
}
