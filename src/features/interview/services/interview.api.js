import axios from "axios";

export async function generateReport(body, signal) {
  const { data } = await axios.post("/api/interview", body, {
    baseURL: import.meta.env.VITE_BASE_URL,
    withCredentials: true,
    signal,
  });
  const report = data?.interViewReport;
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
