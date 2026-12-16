import { ArrowUp, Globe } from "lucide-react";
import Brand from "../features/Brand";
import { PROFILE } from "../config/profile";
import "./site-footer.scss";

// lucide v1 ships no brand icons, so the GitHub mark is inline
const GithubMark = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.38 7.86 10.9.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
  </svg>
);

export default function SiteFooter({ compact = false }) {
  const year = new Date().getFullYear();
  return (
    <footer className={"site-footer" + (compact ? " compact" : "")}>
      {!compact && (
        <div className="sf-main">
          <div className="sf-brand">
            <Brand />
            <p>AI-powered interview prep: match score, practice questions and a study plan from your own resume.</p>
          </div>
          <div className="sf-links">
            <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">
              <GithubMark /> GitHub
            </a>
            <a href={PROFILE.portfolio} target="_blank" rel="noopener noreferrer">
              <Globe /> Portfolio
            </a>
          </div>
        </div>
      )}
      <div className="sf-bottom">
        <span>
          © {year} PeakPrep · Built by <strong>{PROFILE.name}</strong>
        </span>
        {compact ? (
          <span className="sf-inline">
            <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={PROFILE.portfolio} target="_blank" rel="noopener noreferrer">Portfolio</a>
          </span>
        ) : (
          <button className="btn btn-ghost sm" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <ArrowUp /> Back to top
          </button>
        )}
      </div>
    </footer>
  );
}
