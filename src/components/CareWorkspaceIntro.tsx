import { ArrowDown, ClipboardPenLine, ListTodo, UserRoundCheck } from "lucide-react";

const WORKFLOW = [
  { icon: ClipboardPenLine, title: "Record the update", text: "Write what your family member shared." },
  { icon: ListTodo, title: "Detect care needs", text: "SaathCare flags urgency and creates follow-up tasks." },
  { icon: UserRoundCheck, title: "Assign the follow-up", text: "Give each task an owner and close the loop." },
];

export function CareWorkspaceIntro() {
  return (
    <div className="intro-copy">
      <h1>Family care coordination from everyday check-ins</h1>
      <p className="intro-lead">
        Turn one plain-language update into urgent signals, care tasks, and clear family ownership.
      </p>
      <a className="intro-link" href="#check-in-form">
        Record a check-in <ArrowDown size={18} />
      </a>
    </div>
  );
}

export function CareWorkflow() {
  return (
      <ol className="workflow" id="how-it-works" aria-label="How SaathCare works">
        {WORKFLOW.map(({ icon: Icon, title, text }) => (
          <li key={title}>
            <Icon aria-hidden="true" />
            <div>
              <strong>{title}</strong>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
  );
}
