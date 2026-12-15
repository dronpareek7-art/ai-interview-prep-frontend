import { BriefcaseBusiness, FileText, UserRound } from "lucide-react";
import "../style/submitted.scss";

const heading = /^(?:(?:professional |career |profile )?summary|objective|(?:technical |core |key )?skills|(?:work |professional |relevant )?experience|(?:personal |key )?projects|education|certifications?|achievements|languages|interests|awards|(?:key )?responsibilities|(?:preferred |minimum )?qualifications|requirements|benefits|about us|about the role):?$/i;
const bullet = /^(?:[-*•▪●]|\d+[.)])\s+/;

function formatLines(text, resume) {
  const blocks = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (bullet.test(line)) {
      if (blocks.at(-1)?.type !== "list") blocks.push({ type: "list", items: [] });
      blocks.at(-1).items.push(line);
    } else if (heading.test(line) || /^#{1,4}\s/.test(line)) {
      blocks.push({ type: "heading", text: line.replace(/^#{1,4}\s+/, "") });
    } else {
      const label = line.match(/^([^:]{1,45}:\s+)(.+)$/);
      const title = resume && !blocks.length && line.length < 65;
      blocks.push({ type: "line", text: line, label, title });
    }
  }

  return blocks.map((block, i) => {
    if (block.type === "heading") return <h3 key={i}>{block.text}</h3>;
    if (block.type === "list") {
      return <ul key={i}>{block.items.map((item, j) => (
        <li key={j}>{item}</li>
      ))}</ul>;
    }
    if (block.label) {
      return <p key={i}><strong>{block.label[1]}</strong>{block.label[2]}</p>;
    }
    return <p key={i}>{block.title ? <strong>{block.text}</strong> : block.text}</p>;
  });
}

export default function SubmittedDetails({ report }) {
  const sections = [
    ["Job description", BriefcaseBusiness, report.jobDescription],
    ["About you", UserRound, report.selfDescription],
    ["Resume", FileText, report.resume],
  ];
  return (
    <details className="panel submitted">
      <summary>Review submitted details</summary>
      {sections.map(([title, Icon, text]) => text?.trim() && (
        <section key={title}>
          <h2><Icon aria-hidden="true" />{title}</h2>
          {formatLines(text, title === "Resume")}
        </section>
      ))}
    </details>
  );
}
