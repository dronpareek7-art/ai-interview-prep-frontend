import { useRef, useState } from "react";
import {
  LogOut,
  UploadCloud,
  Sparkles,
  BriefcaseBusiness,
  UserRound,
  FileText,
  X,
  ClipboardPaste,
  Check,
  Circle,
  ScanSearch,
  ListChecks,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Brand from "../../Brand";
import SiteFooter from "../../../components/SiteFooter";
import { useAuth } from "../../auth/hooks/useAuth";
import { useInterview } from "../hooks/useInterview";
import Preparing from "../components/Preparing";
import Report from "../components/Report";
import History from "../components/History";
import Ring from "../components/Ring";
import "../style/home.scss";

const MAX = 5 * 1024 * 1024;
const STARTERS = [
  "Years of experience: ",
  "My top strengths: ",
  "Career goal: ",
];
const words = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);
const size = (b) => (b > 1024 * 1024 ? (b / 1024 / 1024).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB");

export default function Home() {
  const { user, handleLogout } = useAuth();
  const { report, loading, loadError, pending, error, submit, cancel, reset } = useInterview();
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [jd, setJd] = useState("");
  const [about, setAbout] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const [leaving, setLeaving] = useState(false);
  const inputRef = useRef(null);
  const aboutRef = useRef(null);

  async function logout() {
    setLeaving(true);
    try {
      await handleLogout();
    } catch (err) {
      setLogoutError(err.message);
      setLeaving(false);
    }
  }

  function pick(f) {
    if (!f) return;
    if (f.type !== "application/pdf") {
      setFileError("That isn't a PDF. Export your resume as a PDF and try again.");
    } else if (f.size > MAX) {
      setFileError(`That file is ${size(f.size)}. Choose a PDF up to 5 MB.`);
    } else {
      setFileError("");
      return setFile(f);
    }
    if (inputRef.current) inputRef.current.value = "";
    setFile(null);
  }
  function drop(e) {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (!f) return;
    try {
      const dt = new DataTransfer();
      dt.items.add(f);
      inputRef.current.files = dt.files;
    } catch {
      /* older browsers: input stays empty, user can browse instead */
    }
    pick(f);
  }
  function removeFile() {
    if (inputRef.current) inputRef.current.value = "";
    setFile(null);
    setFileError("");
  }
  async function paste() {
    try {
      const t = await navigator.clipboard.readText();
      if (t) setJd(t);
    } catch {
      /* clipboard blocked: user can paste manually */
    }
  }
  function addStarter(text) {
    setAbout((a) => (a && !a.endsWith("\n") ? a + "\n" : a) + text);
    aboutRef.current?.focus();
  }

  const jdWords = words(jd);
  const pct = Math.round(
    (file ? 40 : 0) + (Math.min(jdWords, 120) / 120) * 40 + (Math.min(words(about), 25) / 25) * 20,
  );
  const ready = !!file && jd.trim().length > 0;
  const first = user.username?.split(" ")[0] ?? "there";
  const checklist = [
    [!!file, "Resume added"],
    [jdWords >= 40, "Job description detailed"],
    [words(about) >= 10, "About you shared"],
  ];

  return (
    <main className="workspace">
      <header className="topbar">
        <Brand />
        <span className="who">
          <span className="avatar" aria-hidden="true">
            {user.username?.[0]?.toUpperCase()}
          </span>
          <strong>{user.username}</strong>
        </span>
        <button className="btn btn-ghost" disabled={leaving} onClick={logout}>
          <LogOut />
          <span>Log out</span>
        </button>
      </header>
      {logoutError && <p role="alert">{logoutError}</p>}
      {pending && <Preparing cancel={cancel} />}
      {loading && <p role="status">Loading report…</p>}
      {loadError && (
        <p role="alert">
          {loadError}{" "}
          <button className="btn btn-soft sm" onClick={reset}>Back to home</button>
        </p>
      )}
      {report && <Report key={report._id} report={report} reset={reset} />}
      <section hidden={pending || !!report || loading || !!loadError}>
        <div className="intro">
          <div>
            <h1>Hey {first}, let’s get you interview-ready.</h1>
            <p>Add your resume and the job post. You’ll get a match score, practice questions and a 7-day plan.</p>
          </div>
          <div className="ready-card" aria-live="polite">
            <Ring value={pct} size={84} stroke={8} />
            <ul>
              {checklist.map(([ok, text]) => (
                <li key={text} className={ok ? "ok" : ""}>
                  {ok ? <Check /> : <Circle />}
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <form onSubmit={submit}>
          <div className="panel">
            <h2>
              <span className="step">1</span>
              <UserRound />
              Your profile
            </h2>
            <label htmlFor="resume-input" className="lbl">Resume</label>
            <div
              className={"drop" + (dragging ? " drag" : "") + (file ? " has-file" : "")}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={drop}
            >
              <input
                ref={inputRef}
                id="resume-input"
                type="file"
                name="resume"
                accept="application/pdf"
                onChange={(e) => pick(e.target.files[0])}
              />
              <AnimatePresence mode="wait" initial={false}>
                {file ? (
                  <motion.div
                    key="file"
                    className="file-card"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                  >
                    <FileText />
                    <span>
                      <b>{file.name}</b>
                      <small>{size(file.size)} · PDF ready</small>
                    </span>
                    <button type="button" className="btn btn-ghost x" aria-label="Remove resume" onClick={removeFile}>
                      <X />
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    className="drop-empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <UploadCloud />
                    <b>{dragging ? "Drop it here" : "Drop your resume or browse"}</b>
                    <small>PDF · Up to 5 MB</small>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {fileError && <p role="alert">{fileError}</p>}

            <label htmlFor="about" className="lbl">
              About you <small>(optional, sharper questions)</small>
            </label>
            <textarea
              ref={aboutRef}
              id="about"
              name="selfDescription"
              rows="5"
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="Share your experience, strengths and career goals…"
            />
            <div className="chips">
              {STARTERS.map((s) => (
                <button type="button" key={s} onClick={() => addStarter(s)}>
                  + {s.replace(": ", "")}
                </button>
              ))}
            </div>
          </div>

          <div className="panel">
            <h2>
              <span className="step">2</span>
              <BriefcaseBusiness />
              Target role
            </h2>
            <div className="lbl-row">
              <label htmlFor="jd" className="lbl">Job description</label>
              <button type="button" className="btn btn-soft sm" onClick={paste}>
                <ClipboardPaste /> Paste
              </button>
            </div>
            <textarea
              id="jd"
              name="jobDescription"
              rows="11"
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              placeholder="Paste the full job posting, including responsibilities and required skills…"
            />
            <div className="meter" aria-hidden="true">
              <i style={{ width: Math.min(100, (jdWords / 120) * 100) + "%" }} />
            </div>
            <small className="count">
              {jdWords} words · {jdWords >= 120 ? "Great detail" : jdWords >= 40 ? "Good, more detail gives sharper questions" : "Paste the full posting for the best results"}
            </small>
            {error && <p role="alert">{error}</p>}
          </div>

          <div className="cta-bar">
            <p>
              {!file ? "Add your resume to continue." : !jd.trim() ? "Now paste the job description." : "All set. Generate your report when you’re ready."}
            </p>
            <button className="btn btn-primary" disabled={!ready || pending}>
              <Sparkles />
              Generate interview report
            </button>
          </div>
        </form>

        {!report && !loading && !loadError && !pending && <History />}

        <div className="how">
          <h2>How PeakPrep works</h2>
          <ol>
            {[
              [UploadCloud, "Add your inputs", "Upload your resume and paste the job post you’re targeting."],
              [ScanSearch, "Get your analysis", "See a role-match score, skill gaps and tailored questions."],
              [ListChecks, "Practice and track", "Follow a day-by-day plan and tick off what you’ve covered."],
            ].map(([Icon, title, text], i) => (
              <li key={title} style={{ "--i": i }}>
                <span className="ic"><Icon aria-hidden="true" /></span>
                <b>{title}</b>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
