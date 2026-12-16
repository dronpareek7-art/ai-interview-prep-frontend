import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { generateReport, getReport } from "../services/interview.api";

export function useInterview() {
  const { interviewId } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);

  const current = report && report._id === interviewId ? report : null;
  const failed = loadError && loadError.id === interviewId ? loadError.message : "";

  useEffect(() => {
    if (!interviewId || current) return;
    const controller = new AbortController();
    getReport(interviewId, controller.signal)
      .then(setReport)
      .catch((err) => {
        if (!controller.signal.aborted)
          setLoadError({ id: interviewId, message: err.response?.data?.message || err.message });
      });
    return () => controller.abort();
  }, [interviewId, current]);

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
        navigate(`/interview/${result._id}`);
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
    report: current,
    loading: !!interviewId && !current && !failed,
    loadError: failed,
    pending,
    error,
    submit,
    cancel: () => request.current?.abort(),
    reset: () => {
      setLoadError(null);
      navigate("/");
    },
  };
}
