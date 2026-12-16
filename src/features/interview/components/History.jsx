import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { getReports } from "../services/interview.api";

const date = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function History() {
  const [state, setState] = useState({ list: null, error: "" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    getReports(controller.signal)
      .then((list) => setState({ list, error: "" }))
      .catch((err) => {
        if (!controller.signal.aborted)
          setState({ list: null, error: err.response?.data?.message || err.message });
      });
    return () => controller.abort();
  }, [attempt]);
  const { list, error } = state;

  return (
    <div className="panel history">
      <h2>Your past reports</h2>
      {error && (
        <p role="alert">
          {error}{" "}
          <button type="button" className="btn btn-soft sm" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </button>
        </p>
      )}
      {!list && !error && <p>Loading reports…</p>}
      {list?.length === 0 && <p>No reports yet. Generate your first one above.</p>}
      <ul>
        {list?.map((r) => (
          <li key={r._id}>
            <Link to={`/interview/${r._id}`}>
              <span>
                <b>{r.title}</b>
                <small>{date(r.createdAt)}</small>
              </span>
              <strong>{r.matchScore ?? "—"}% match</strong>
              <ChevronRight aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
