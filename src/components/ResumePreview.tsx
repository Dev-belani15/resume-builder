import {
  cleanUrlDisplay,
  ensureHref,
  hasNonEmptyValues,
  isResumeEmpty,
  type ResumeData,
  type TemplateId,
} from "@/lib/resume";

interface ResumePreviewProps {
  data: ResumeData;
  template: TemplateId;
}

export function ResumePreview({ data, template }: ResumePreviewProps) {
  const isDetailed = template === "detailed";
  const empty = isResumeEmpty(data);

  if (empty) {
    return (
      <div className="resume-sheet flex min-h-[520px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-base font-semibold text-slate-700">
          Your live resume preview will appear here
        </p>
        <p className="mt-2 max-w-sm text-sm text-slate-500">
          Start typing in the form on the left, or click{" "}
          <span className="font-medium text-slate-700">Load sample</span> to see
          how both single-column ATS-safe templates look.
        </p>
      </div>
    );
  }

  const { basics } = data;
  const filledLinks = basics.links.map((l) => l.trim()).filter(Boolean);
  const contactItems: Array<{ key: string; content: React.ReactNode }> = [];

  if (basics.email.trim()) {
    contactItems.push({
      key: "email",
      content: (
        <a
          href={`mailto:${basics.email.trim()}`}
          className="hover:underline"
        >
          {basics.email.trim()}
        </a>
      ),
    });
  }
  if (basics.phone.trim()) {
    contactItems.push({
      key: "phone",
      content: <span>{basics.phone.trim()}</span>,
    });
  }
  if (basics.location.trim()) {
    contactItems.push({
      key: "location",
      content: <span>{basics.location.trim()}</span>,
    });
  }
  filledLinks.forEach((link, idx) => {
    contactItems.push({
      key: `link-${idx}`,
      content: (
        <a
          href={ensureHref(link)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-700 hover:underline"
        >
          {cleanUrlDisplay(link)}
        </a>
      ),
    });
  });

  const filledSkills = data.skills.filter(
    (s) => s.category.trim() || hasNonEmptyValues(s.items),
  );
  const filledExp = data.experience.filter(
    (e) =>
      e.role.trim() ||
      e.company.trim() ||
      e.location.trim() ||
      e.start.trim() ||
      e.end.trim() ||
      hasNonEmptyValues(e.bullets),
  );
  const filledProjects = data.projects.filter(
    (p) =>
      p.name.trim() ||
      (p.description ?? "").trim() ||
      p.link.trim() ||
      hasNonEmptyValues(p.tech) ||
      hasNonEmptyValues(p.bullets),
  );
  const filledEdu = data.education.filter(
    (e) =>
      e.school.trim() || e.degree.trim() || e.years.trim() || e.notes.trim(),
  );
  const filledExtras = data.extras.map((x) => x.trim()).filter(Boolean);

  return (
    <article
      id="resume-print-root"
      data-template={template}
      aria-label="Resume preview"
      className={`resume-sheet rounded-xl border border-slate-200 bg-white shadow-xs ${
        isDetailed
          ? "px-8 py-9 text-[13.5px] leading-[1.52] sm:px-10 sm:py-11"
          : "px-6 py-7 text-[12.5px] leading-[1.38] sm:px-8 sm:py-8"
      }`}
    >
      {/* Header / Basics — single column */}
      {(basics.name.trim() || basics.title.trim() || contactItems.length > 0) && (
        <header
          className={`resume-entry ${
            isDetailed ? "mb-5 text-left" : "mb-4 text-center"
          }`}
        >
          {basics.name.trim() && (
            <h1
              className={`font-bold tracking-tight text-slate-900 ${
                isDetailed ? "text-[26px] leading-tight" : "text-[23px] leading-tight"
              }`}
            >
              {basics.name.trim()}
            </h1>
          )}
          {basics.title.trim() && (
            <p
              className={`mt-0.5 text-slate-600 ${
                isDetailed ? "text-[14.5px] font-medium" : "text-[13px]"
              }`}
            >
              {basics.title.trim()}
            </p>
          )}
          {contactItems.length > 0 && (
            <p
              className={`mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-slate-600 ${
                isDetailed ? "justify-start" : "justify-center"
              }`}
            >
              {contactItems.map((item, idx) => (
                <span key={item.key} className="inline-flex items-center gap-2">
                  {idx > 0 && (
                    <span className="text-slate-300" aria-hidden="true">
                      •
                    </span>
                  )}
                  {item.content}
                </span>
              ))}
            </p>
          )}
        </header>
      )}

      {/* Summary */}
      {data.summary.trim() && (
        <section className={`resume-section ${isDetailed ? "mb-5" : "mb-3.5"}`}>
          <h2 className="resume-section-heading mb-1.5 border-b border-blue-700 pb-0.5 text-[11.5px] font-bold uppercase tracking-[0.08em] text-blue-700">
            Summary
          </h2>
          <p className="text-slate-800 whitespace-pre-line">
            {data.summary.trim()}
          </p>
        </section>
      )}

      {/* Skills */}
      {filledSkills.length > 0 && (
        <section className={`resume-section ${isDetailed ? "mb-5" : "mb-3.5"}`}>
          <h2 className="resume-section-heading mb-1.5 border-b border-blue-700 pb-0.5 text-[11.5px] font-bold uppercase tracking-[0.08em] text-blue-700">
            Skills
          </h2>
          <div className={isDetailed ? "space-y-1.5" : "space-y-0.5"}>
            {filledSkills.map((group) => {
              const itemsText = group.items
                .map((x) => x.trim())
                .filter(Boolean)
                .join(", ");
              return (
                <p key={group.id} className="resume-bullet text-slate-800">
                  {group.category.trim() && (
                    <span className="font-semibold text-slate-900">
                      {group.category.trim()}:{" "}
                    </span>
                  )}
                  {itemsText}
                </p>
              );
            })}
          </div>
        </section>
      )}

      {/* Experience */}
      {filledExp.length > 0 && (
        <section className={`resume-section ${isDetailed ? "mb-5" : "mb-3.5"}`}>
          <h2 className="resume-section-heading mb-1.5 border-b border-blue-700 pb-0.5 text-[11.5px] font-bold uppercase tracking-[0.08em] text-blue-700">
            Experience
          </h2>
          <div className={isDetailed ? "space-y-4" : "space-y-2.5"}>
            {filledExp.map((exp) => {
              const dates = [exp.start.trim(), exp.end.trim()]
                .filter(Boolean)
                .join(" – ");
              const bullets = exp.bullets.map((b) => b.trim()).filter(Boolean);
              return (
                <div key={exp.id} className="resume-entry">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <div className="text-slate-900">
                      {exp.role.trim() && (
                        <span className="font-semibold">{exp.role.trim()}</span>
                      )}
                      {exp.company.trim() && (
                        <span className="text-slate-700">
                          {exp.role.trim() ? " | " : ""}
                          {exp.company.trim()}
                        </span>
                      )}
                      {exp.location.trim() && (
                        <span className="text-[11.5px] italic text-slate-500">
                          {" "}
                          — {exp.location.trim()}
                        </span>
                      )}
                    </div>
                    {dates && (
                      <span className="text-[11.5px] text-slate-600 shrink-0">
                        {dates}
                      </span>
                    )}
                  </div>
                  {bullets.length > 0 && (
                    <ul
                      className={`mt-1 list-disc pl-4.5 text-slate-800 ${
                        isDetailed ? "space-y-1" : "space-y-0.5"
                      }`}
                    >
                      {bullets.map((bullet, idx) => (
                        <li key={idx} className="resume-bullet">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Projects */}
      {filledProjects.length > 0 && (
        <section className={`resume-section ${isDetailed ? "mb-5" : "mb-3.5"}`}>
          <h2 className="resume-section-heading mb-1.5 border-b border-blue-700 pb-0.5 text-[11.5px] font-bold uppercase tracking-[0.08em] text-blue-700">
            Projects
          </h2>
          <div className={isDetailed ? "space-y-3.5" : "space-y-2"}>
            {filledProjects.map((proj) => {
              const techStr = proj.tech
                .map((t) => t.trim())
                .filter(Boolean)
                .join(", ");
              const bullets = proj.bullets.map((b) => b.trim()).filter(Boolean);
              return (
                <div key={proj.id} className="resume-entry">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <div>
                      {proj.name.trim() && (
                        <span className="font-semibold text-slate-900">
                          {proj.name.trim()}
                        </span>
                      )}
                      {techStr && (
                        <span className="text-[11.5px] italic text-slate-600">
                          {proj.name.trim() ? " — " : ""}
                          {techStr}
                        </span>
                      )}
                    </div>
                    {proj.link.trim() && (
                      <a
                        href={ensureHref(proj.link)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11.5px] text-blue-700 hover:underline shrink-0"
                      >
                        {cleanUrlDisplay(proj.link)}
                      </a>
                    )}
                  </div>
                  {isDetailed && (proj.description ?? "").trim() && (
                    <p className="mt-0.5 text-[12px] italic text-slate-600">
                      {proj.description!.trim()}
                    </p>
                  )}
                  {bullets.length > 0 && (
                    <ul
                      className={`mt-1 list-disc pl-4.5 text-slate-800 ${
                        isDetailed ? "space-y-1" : "space-y-0.5"
                      }`}
                    >
                      {bullets.map((bullet, idx) => (
                        <li key={idx} className="resume-bullet">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Education */}
      {filledEdu.length > 0 && (
        <section className={`resume-section ${isDetailed ? "mb-5" : "mb-3.5"}`}>
          <h2 className="resume-section-heading mb-1.5 border-b border-blue-700 pb-0.5 text-[11.5px] font-bold uppercase tracking-[0.08em] text-blue-700">
            Education
          </h2>
          <div className={isDetailed ? "space-y-2.5" : "space-y-1.5"}>
            {filledEdu.map((edu) => (
              <div key={edu.id} className="resume-entry">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <div className="text-slate-900">
                    {edu.school.trim() && (
                      <span className="font-semibold">{edu.school.trim()}</span>
                    )}
                    {edu.degree.trim() && (
                      <span className="text-slate-700">
                        {edu.school.trim() ? " | " : ""}
                        {edu.degree.trim()}
                      </span>
                    )}
                  </div>
                  {edu.years.trim() && (
                    <span className="text-[11.5px] text-slate-600 shrink-0">
                      {edu.years.trim()}
                    </span>
                  )}
                </div>
                {edu.notes.trim() && (
                  <p className="mt-0.5 text-[11.5px] text-slate-600">
                    {edu.notes.trim()}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Extras */}
      {filledExtras.length > 0 && (
        <section className="resume-section">
          <h2 className="resume-section-heading mb-1.5 border-b border-blue-700 pb-0.5 text-[11.5px] font-bold uppercase tracking-[0.08em] text-blue-700">
            Additional
          </h2>
          <ul className="list-disc space-y-0.5 pl-4.5 text-slate-800">
            {filledExtras.map((extra, idx) => (
              <li key={idx} className="resume-bullet">
                {extra}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
