import { useState, useRef, useEffect } from "react";
import { generateReport } from "../services/interview.api";

const KEY = "peakprep-report";
export const clearSavedReport = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
};
function loadReport() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function useInterview() {
  const [report, setReport] = useState(loadReport);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  async function submit(event) {
    event.preventDefault();
    if (request.current) return;
    const body = new FormData(event.currentTarget);
    const file = body.get("resume");
    if (
      !file.size ||
      file.type !== "application/pdf" ||
      file.size > 5 * 1024 * 1024
    )
      return setError("Choose a non-empty PDF up to 5 MB.");
    if (!body.get("jobDescription").trim())
      return setError("Enter the job description.");
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError("");
    try {
      const result = await generateReport(body, controller.signal);
      if (!controller.signal.aborted) {
        setReport(result);
        try {
          localStorage.setItem(KEY, JSON.stringify(result));
        } catch {
          /* too large or blocked: report still shows this visit */
        }
      }
    } catch (err) {
      if (!controller.signal.aborted)
        setError(
          err.response?.status === 401
            ? "Session expired. Log out and sign in again."
            : err.response?.data?.message || err.message,
        );
    } finally {
      request.current = null;
      setPending(false);
    }
  }
  return {
    report,
    pending,
    error,
    submit,
    cancel: () => request.current?.abort(),
    reset: () => {
      clearSavedReport();
      setReport(null);
    },
  };
}
