import type { ResumeData } from "./resume";

interface Entry {
  label: string;
  named: boolean;
  lines: string[];
  target: string;
  nameTarget: string;
}

const action = /\b(built|build|created?|designed?|developed?|implemented?|led|lead|organized?|managed?|trained?|taught|teach|wrote|write|produced?|prepared?|supported?|coached?|analy[sz]ed?|researched?|tested?|delivered?|improved?|reduced?|served?|mentored?|coordinated?|automated?|launched?|maintained?|assisted?|provided?|facilitated?|volunteered?|planned?|helped?|edited?|ran|made|handled?|resolved?|processed?|presented?|conducted?|shipped?|translated?|scheduled?)\b/i;
const outcome = /\b(for|so that|used by|helping|helped|enabled?|allowed?|let|serving|served|resulting|increas\w*|reduc\w*|improv\w*|saving|saved|cutting|lowering|adopted|prevent\w*)\b/i;

function assessLine(line: string) {
  const words = line.trim().split(/\s+/).filter(Boolean).length;
  const hasAction = action.test(line) && words >= 3;
  const readable = words >= 3 && words <= 40;
  const hasOutcome = words >= 5 && (outcome.test(line) || /\d+(?:\.\d+)?\s*(?:%|hours?|days?|users?|customers?|students?)/i.test(line));
  return {
    clarity: (readable ? 10 : 0) + (hasAction ? 10 : 0),
    evidence: (hasAction ? 20 : 0) + (hasOutcome ? 20 : 0),
  };
}

export function assessResume(data: ResumeData) {
  const entries: Entry[] = [
    ...data.experience.map(e => ({
      label: e.role.trim() || e.company.trim() || "Experience entry",
      named: !!e.role.trim(), lines: e.bullets, target: `exp-detail-${e.id}`,
      nameTarget: `exp-name-${e.id}`,
    })),
    ...data.projects.map(p => ({
      label: p.name.trim() || "Project", named: !!p.name.trim(),
      lines: [...p.bullets, p.description || ""], target: `proj-detail-${p.id}`,
      nameTarget: `proj-name-${p.id}`,
    })),
  ];
  for (const [index, extra] of data.extras.entries()) {
    if (/\b(volunteer\w*|mentor\w*|community service)\b/i.test(extra)) {
      entries.push({ label: "Volunteer work", named: true, lines: [extra],
        target: index ? `extra-${index}` : "extra", nameTarget: index ? `extra-${index}` : "extra" });
    }
  }
  const hasWork = entries.some(e => e.named || e.lines.some(s => s.trim()));
  for (const e of data.education) {
    if (hasWork && !action.test(e.notes)) continue;
    entries.push({ label: e.degree.trim() || e.school.trim() || "Education",
      named: !!(e.degree.trim() || e.school.trim()), lines: [e.notes],
      target: `edu-detail-${e.id}`, nameTarget: `edu-name-${e.id}` });
  }
  const name = !!data.basics.name.trim();
  const contact = /\S+@\S+\.\S+/.test(data.basics.email) ||
    data.basics.phone.replace(/\D/g, "").length >= 7 ||
    data.basics.links.some(link => /^https?:\/\/\S+\.\S+/i.test(link.trim()));
  const scored = entries.filter(e => e.named || e.lines.some(s => s.trim())).map(entry => {
    const lines = entry.lines.map(assessLine);
    const clarity = (entry.named ? 10 : 0) + Math.max(0, ...lines.map(l => l.clarity));
    const evidence = Math.max(0, ...lines.map(l => l.evidence));
    return { ...entry, clarity, evidence };
  });
  const context = scored.some(e => e.named);
  const completeness = (name ? 10 : 0) + (contact ? 10 : 0) + (context ? 10 : 0);
  const average = (key: "clarity" | "evidence") => scored.length
    ? Math.round(scored.reduce((sum, e) => sum + e[key], 0) / scored.length) : 0;
  const clarity = average("clarity");
  const evidence = average("evidence");
  const weakest = scored.sort((a, b) => a.clarity + a.evidence - b.clarity - b.evidence)[0] ?? entries[0];
  let tip: { text: string; target: string; label: string } | null = null;
  if (!name) tip = { text: "Add the name you want readers to see.", target: "basics-name", label: "Edit name" };
  else if (!contact) tip = { text: "Give readers a way to reach you. Add an email, phone number, or contact link.", target: "basics-email", label: "Edit contact details" };
  else if (!weakest) tip = { text: "Give readers a concrete example of your work. A class project or volunteer assignment counts.", target: "quality-add-project", label: "Go to projects" };
  else if (!weakest.named) tip = { text: "Give this entry a role, project, or course name so readers know what it describes.", target: weakest.nameTarget, label: "Name this entry" };
  else if (clarity < 30 || evidence < 40) {
    const detail = !weakest.lines.some(s => s.trim()) ? "What did you personally do or produce?"
      : weakest.evidence < 40 ? "What did you make, who used it, or what changed as a result?"
      : "Describe your contribution in one concise sentence with a clear action.";
    tip = { text: `${weakest.label}: ${detail}`, target: weakest.target, label: "Edit this entry" };
  }
  return { total: completeness + clarity + evidence, completeness, clarity, evidence, tip };
}
