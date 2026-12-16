import preparingArt from "../../../assets/images/preparing.webp";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Lightbulb, Check, Timer, FileSearch, ScanSearch, Gauge, CalendarCheck } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { TextShimmerWave } from "@/components/text-shimmer-wave";

const prompts = [
  "How would you introduce yourself in 30 seconds?",
  "Which project best shows why you fit this role?",
  "Describe a trade-off you made on a recent project.",
  "What feedback changed how you work?",
  "What would you ask the hiring manager?",
];
const hints = [
  "Start with your current role, one achievement and why this job interests you.",
  "Pick one requirement from the posting and connect it to a measurable result.",
  "Name the options you considered and what you gave up to meet your goal.",
  "Describe one change you made and how you knew it worked.",
  "Ask what success would look like in your first three months.",
];
const steps = [
  [FileSearch, "Reading your resume", "Pulling out skills, projects and experience"],
  [ScanSearch, "Analyzing the job description", "Matching requirements to your background"],
  [Gauge, "Spotting skill gaps", "Ranking what to brush up on first"],
  [CalendarCheck, "Writing your study plan", "Turning gaps into daily practice"],
];
const TIMER = 30;

export default function Preparing({ cancel }) {
  const [seconds, setSeconds] = useState(0);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [showHint, setShowHint] = useState(false);
  const [done, setDone] = useState({});
  const [left, setLeft] = useState(null); // null = timer idle
  const reduced = useReducedMotion();

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (left === null || left <= 0) return;
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  const stage = Math.min(Math.floor(seconds / 8), steps.length - 1);
  // Estimated, not real backend progress: eases toward 94% and waits there
  const pct = Math.round(94 * (1 - Math.exp(-seconds / 22)));
  const doneCount = Object.keys(done).length;

  function go(next, d = 1) {
    setDir(d);
    setShowHint(false);
    setLeft(null);
    setIndex((next + prompts.length) % prompts.length);
  }
  function answered() {
    setDone((o) => ({ ...o, [index]: true }));
    go(index + 1);
  }

  return (
    <section className="waiting">
      <div className="wait-visual">
        <img src={preparingArt} width="1774" height="887" alt="" />
        <p className="wait-tip">
          <Lightbulb aria-hidden="true" />
          <span>Tip: say your answers out loud. It’s the closest thing to the real interview.</span>
        </p>
      </div>

      <div className="wait-body">
        <header>
          <h1 role="status" aria-label="Building Your Report">
            {reduced ? (
              "Building Your Report"
            ) : (
              <TextShimmerWave as="span" baseColor="#143e39" shimmerColor="#cf591e" duration={1.45}>
                Building Your Report
              </TextShimmerWave>
            )}
          </h1>
          <span className="elapsed">{seconds}s</span>
        </header>

        <div className="wait-bar" role="progressbar" aria-label="Estimated progress" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <i style={{ width: pct + "%" }} />
        </div>

        <ol className="steps">
          {steps.map(([Icon, title, text], i) => (
            <li key={title} className={i < stage ? "done" : i === stage ? "now" : ""}>
              <span className="ic">{i < stage ? <Check aria-hidden="true" /> : <Icon aria-hidden="true" />}</span>
              <span className="tx">
                <b>{title}</b>
                <small>{text}</small>
              </span>
              {i === stage && <span className="live" aria-hidden="true"><i /><i /><i /></span>}
            </li>
          ))}
        </ol>

        <article>
          <div className="warm-top">
            <strong>Interview warm-up</strong>
            <span className="tally">{doneCount} of {prompts.length} practiced</span>
          </div>
          <div className="pips">
            {prompts.map((_, i) => (
              <button
                key={i}
                aria-label={`Question ${i + 1}`}
                aria-current={i === index}
                className={(i === index ? "on " : "") + (done[i] ? "done" : "")}
                onClick={() => go(i, i > index ? 1 : -1)}
              />
            ))}
          </div>
          <div className="q-slot" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.h2
                key={index}
                initial={{ opacity: 0, x: reduced ? 0 : 24 * dir }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduced ? 0 : -24 * dir }}
                transition={{ duration: 0.2 }}
              >
                {prompts[index]}
              </motion.h2>
            </AnimatePresence>
          </div>
          <AnimatePresence initial={false}>
            {showHint && (
              <motion.p
                role="note"
                className="hint-box"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
              >
                <span>{hints[index]}</span>
              </motion.p>
            )}
          </AnimatePresence>
          <div className="actions">
            <button className="btn btn-ghost" aria-expanded={showHint} onClick={() => setShowHint(!showHint)}>
              <Lightbulb />
              {showHint ? "Hide hint" : "Show hint"}
            </button>
            <button
              className={"btn btn-ghost timer" + (left === 0 ? " end" : "")}
              onClick={() => setLeft(left === null || left === 0 ? TIMER : null)}
            >
              <Timer />
              {left === null ? `Try it in ${TIMER}s` : left === 0 ? "Time. Go again" : `${left}s · stop`}
            </button>
          </div>
          <div className="actions main">
            <button className="btn btn-ghost" aria-label="Previous question" onClick={() => go(index - 1, -1)}>
              <ArrowLeft />
            </button>
            <button className="btn btn-soft" onClick={answered}>
              <Check /> I practiced this
            </button>
            <button className="btn btn-primary" onClick={() => go(index + 1)}>
              Next question <ArrowRight />
            </button>
          </div>
        </article>
        <button className="btn btn-ghost stop" onClick={cancel}>
          Stop waiting
        </button>
      </div>
    </section>
  );
}
