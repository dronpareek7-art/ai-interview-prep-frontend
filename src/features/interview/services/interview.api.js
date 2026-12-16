import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.PROD ? "" : import.meta.env.VITE_BASE_URL,
  withCredentials: true,
});

export async function getReports(signal) {
  const { data } = await api.get("/api/interview", { signal });
  return data.interviewReports ?? [];
}

export async function getReport(id, signal) {
  const { data } = await api.get(`/api/interview/report/${id}`, { signal });
  return check(data?.interViewReport);
}

export async function generateReport(body, signal) {
  const { data } = await api.post("/api/interview", body, { signal });
  return check(data?.interViewReport);
}

function check(report) {
  if (
    !report ||
    ![
      "technicalQuestions",
      "behavioralQuestions",
      "skillGaps",
      "preparationPlan",
    ].every((key) => Array.isArray(report[key]))
  )
    throw new Error("The report was incomplete. Please try again.");
  return report;
}

export async function getResumePdf(id, signal) {
  try {
    const { data } = await api.post(`/api/interview/report/${id}/resume`, null, {
      responseType: "blob",
      signal,
    });
    if (!data.type.includes("pdf"))
      throw new Error("The server did not return a PDF. Please try again.");
    return data;
  } catch (err) {
    // with responseType "blob", the server's JSON error also arrives as a blob
    const body = await err.response?.data?.text?.().catch(() => "");
    let message = err.message;
    try {
      message = JSON.parse(body).message || message;
    } catch {
      // not JSON: keep the axios message
    }
    throw new Error(message);
  }
}
