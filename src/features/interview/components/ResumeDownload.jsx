import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { getResumePdf } from "../services/interview.api";

export default function ResumeDownload({ id }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);

  async function download() {
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError("");
    try {
      const url = URL.createObjectURL(await getResumePdf(id, controller.signal));
      const link = document.createElement("a");
      link.href = url;
      link.download = "tailored-resume.pdf";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="rp-download">
      <button type="button" className="btn btn-primary sm" onClick={download} disabled={pending}>
        <Download aria-hidden="true" />
        {pending ? "Creating PDF…" : "Download Resume"}
      </button>
      <p role="status">{pending ? "This can take up to a minute." : "Built for this job from your resume."}</p>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
