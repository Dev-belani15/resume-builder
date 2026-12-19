"use client";

import { useState } from "react";
import { Check, Github, Plus, Trash2 } from "lucide-react";
import {
  createId,
  hasNonEmptyValues,
  type EducationItem,
  type ExperienceItem,
  type ProjectItem,
  type ResumeData,
  type SkillGroup,
} from "@/lib/resume";
import { GitHubImportModal } from "./GitHubImportModal";

interface ResumeFormProps {
  data: ResumeData;
  onChange: (next: ResumeData) => void;
  showGitHubImport?: boolean;
}

const inputCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15";
const labelCls = "mb-1 block text-xs font-medium text-slate-700";
const sectionCls = "scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs";
const sectionTitleCls = "text-sm font-semibold text-slate-900";
const addBtnCls =
  "inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-100";
const removeBtnCls =
  "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600";

function StringListEditor({
  items,
  onChange,
  placeholder,
  addLabel,
  multiline = false,
}: {
  items: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
  addLabel: string;
  multiline?: boolean;
}) {
  const updateAt = (index: number, value: string) => {
    const next = [...items];
    next[index] = value;
    onChange(next);
  };

  const removeAt = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const add = () => {
    onChange([...items, ""]);
  };

  return (
    <div className="space-y-2">
      {items.map((item, idx) => (
        <div key={idx} className="flex items-start gap-2">
          {multiline ? (
            <textarea
              rows={2}
              value={item}
              onChange={(e) => updateAt(idx, e.target.value)}
              placeholder={placeholder}
              className={`${inputCls} resize-y`}
            />
          ) : (
            <input
              type="text"
              value={item}
              onChange={(e) => updateAt(idx, e.target.value)}
              placeholder={placeholder}
              className={inputCls}
            />
          )}
          <button
            type="button"
            onClick={() => removeAt(idx)}
            aria-label={`Remove item ${idx + 1}`}
            className="mt-1.5 shrink-0 rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
      <button type="button" onClick={add} className={addBtnCls}>
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        {addLabel}
      </button>
    </div>
  );
}

export function getSectionStatus(data: ResumeData) {
  return [
    {
      id: "sec-basics",
      label: "Basics",
      done: Boolean(data.basics.name.trim() && (data.basics.email.trim() || data.basics.phone.trim())),
    },
    {
      id: "sec-summary",
      label: "Summary",
      done: Boolean(data.summary.trim()),
    },
    {
      id: "sec-skills",
      label: "Skills",
      done: data.skills.some((s) => s.category.trim() || hasNonEmptyValues(s.items)),
    },
    {
      id: "sec-experience",
      label: "Experience",
      done: data.experience.some((e) => e.role.trim() || e.company.trim() || hasNonEmptyValues(e.bullets)),
    },
    {
      id: "sec-projects",
      label: "Projects",
      done: data.projects.some((p) => p.name.trim() || hasNonEmptyValues(p.bullets)),
    },
    {
      id: "sec-education",
      label: "Education",
      done: data.education.some((e) => e.school.trim() || e.degree.trim()),
    },
    {
      id: "sec-extras",
      label: "Extras",
      done: hasNonEmptyValues(data.extras),
    },
  ];
}

export function ResumeForm({
  data,
  onChange,
  showGitHubImport = true,
}: ResumeFormProps) {
  const [githubOpen, setGithubOpen] = useState(false);
  const statuses = getSectionStatus(data);

  const updateBasics = (patch: Partial<ResumeData["basics"]>) => {
    onChange({ ...data, basics: { ...data.basics, ...patch } });
  };

  const addSkillGroup = () => {
    const group: SkillGroup = { id: createId("skill"), category: "", items: [] };
    onChange({ ...data, skills: [...data.skills, group] });
  };

  const updateSkillGroup = (id: string, patch: Partial<SkillGroup>) => {
    onChange({
      ...data,
      skills: data.skills.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  };

  const removeSkillGroup = (id: string) => {
    onChange({ ...data, skills: data.skills.filter((s) => s.id !== id) });
  };

  const addExperience = () => {
    const item: ExperienceItem = {
      id: createId("exp"),
      role: "",
      company: "",
      location: "",
      start: "",
      end: "",
      bullets: [""],
    };
    onChange({ ...data, experience: [...data.experience, item] });
  };

  const updateExperience = (id: string, patch: Partial<ExperienceItem>) => {
    onChange({
      ...data,
      experience: data.experience.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    });
  };

  const removeExperience = (id: string) => {
    onChange({ ...data, experience: data.experience.filter((e) => e.id !== id) });
  };

  const addProject = () => {
    const item: ProjectItem = {
      id: createId("proj"),
      name: "",
      description: "",
      tech: [],
      link: "",
      bullets: [""],
    };
    onChange({ ...data, projects: [...data.projects, item] });
  };

  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    onChange({
      ...data,
      projects: data.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  };

  const removeProject = (id: string) => {
    onChange({ ...data, projects: data.projects.filter((p) => p.id !== id) });
  };

  const handleGitHubImport = (imported: ProjectItem[]) => {
    onChange({ ...data, projects: [...data.projects, ...imported] });
  };

  const addEducation = () => {
    const item: EducationItem = {
      id: createId("edu"),
      school: "",
      degree: "",
      years: "",
      notes: "",
    };
    onChange({ ...data, education: [...data.education, item] });
  };

  const updateEducation = (id: string, patch: Partial<EducationItem>) => {
    onChange({
      ...data,
      education: data.education.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    });
  };

  const removeEducation = (id: string) => {
    onChange({ ...data, education: data.education.filter((e) => e.id !== id) });
  };

  return (
    <div className="space-y-4">
      {/* Quick-jump section nav strip */}
      <nav
        aria-label="Jump to resume section"
        className="flex gap-1.5 overflow-x-auto pb-1"
      >
        {statuses.map((sec) => (
          <a
            key={sec.id}
            href={`#${sec.id}`}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
              sec.done
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700"
            }`}
          >
            {sec.done && (
              <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
            )}
            {sec.label}
          </a>
        ))}
      </nav>

      {/* 1. Basics */}
      <section id="sec-basics" className={sectionCls} aria-labelledby="sec-basics-h">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 id="sec-basics-h" className={sectionTitleCls}>
              1. Basics
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Your personal details stay in your browser and are masked before AI calls.
            </p>
          </div>
          {statuses[0].done && (
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
              Complete
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="basics-name" className={labelCls}>
              Full name
            </label>
            <input
              id="basics-name"
              type="text"
              autoComplete="name"
              value={data.basics.name}
              onChange={(e) => updateBasics({ name: e.target.value })}
              placeholder="Maya Patel"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="basics-title" className={labelCls}>
              Headline / target title
            </label>
            <input
              id="basics-title"
              type="text"
              value={data.basics.title}
              onChange={(e) => updateBasics({ title: e.target.value })}
              placeholder="Full-Stack Software Engineer"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="basics-email" className={labelCls}>
              Email
            </label>
            <input
              id="basics-email"
              type="email"
              autoComplete="email"
              value={data.basics.email}
              onChange={(e) => updateBasics({ email: e.target.value })}
              placeholder="you@example.com"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="basics-phone" className={labelCls}>
              Phone
            </label>
            <input
              id="basics-phone"
              type="tel"
              autoComplete="tel"
              value={data.basics.phone}
              onChange={(e) => updateBasics({ phone: e.target.value })}
              placeholder="+1 (415) 555-0148"
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="basics-location" className={labelCls}>
              Location
            </label>
            <input
              id="basics-location"
              type="text"
              value={data.basics.location}
              onChange={(e) => updateBasics({ location: e.target.value })}
              placeholder="San Francisco, CA"
              className={inputCls}
            />
          </div>
        </div>

        <div className="mt-4">
          <p className={labelCls}>Profile links (LinkedIn, GitHub, Portfolio)</p>
          <StringListEditor
            items={data.basics.links}
            onChange={(links) => updateBasics({ links })}
            placeholder="https://github.com/username"
            addLabel="Add link"
          />
        </div>
      </section>

      {/* 2. Summary */}
      <section id="sec-summary" className={sectionCls} aria-labelledby="sec-summary-h">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 id="sec-summary-h" className={sectionTitleCls}>
              2. Summary
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              2–3 crisp sentences covering your focus, strengths, and experience.
            </p>
          </div>
          <span className="text-[11px] font-medium text-slate-400 tabular-nums">
            {data.summary.trim() ? `${data.summary.trim().split(/\s+/).length} words` : "Optional"}
          </span>
        </div>
        <textarea
          aria-label="Professional summary"
          rows={4}
          value={data.summary}
          onChange={(e) => onChange({ ...data, summary: e.target.value })}
          placeholder="Results-focused engineer with experience building accessible web applications..."
          className={`${inputCls} mt-3 resize-y`}
        />
      </section>

      {/* 3. Skills */}
      <section id="sec-skills" className={sectionCls} aria-labelledby="sec-skills-h">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="sec-skills-h" className={sectionTitleCls}>
              3. Skills (grouped)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Group skills by category, separated by commas.
            </p>
          </div>
          <button type="button" onClick={addSkillGroup} className={addBtnCls}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add skill group
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {data.skills.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-200 px-4 py-3 text-xs text-slate-500">
              No skill groups yet. Click &ldquo;Add skill group&rdquo; to list languages,
              frameworks, or tools.
            </p>
          )}
          {data.skills.map((group) => (
            <div
              key={group.id}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className={labelCls}>Category</label>
                    <input
                      type="text"
                      value={group.category}
                      onChange={(e) =>
                        updateSkillGroup(group.id, { category: e.target.value })
                      }
                      placeholder="Languages"
                      className={inputCls}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Skills (comma-separated)</label>
                    <input
                      type="text"
                      value={group.items.join(", ")}
                      onChange={(e) =>
                        updateSkillGroup(group.id, {
                          items: e.target.value.split(",").map((s) => s.trimStart()),
                        })
                      }
                      placeholder="TypeScript, React, Next.js, SQL"
                      className={inputCls}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeSkillGroup(group.id)}
                  aria-label="Remove skill group"
                  className="mt-5 shrink-0 rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Experience */}
      <section id="sec-experience" className={sectionCls} aria-labelledby="sec-experience-h">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="sec-experience-h" className={sectionTitleCls}>
              4. Experience
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Start with your most recent role, internship, or freelance work.
            </p>
          </div>
          <button type="button" onClick={addExperience} className={addBtnCls}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add experience
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {data.experience.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-200 px-4 py-3 text-xs text-slate-500">
              No experience added yet. Students or career starters can leave this empty
              and highlight Projects instead.
            </p>
          )}
          {data.experience.map((exp, idx) => (
            <div
              key={exp.id}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    {exp.role.trim() || `Role ${idx + 1}`}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10.5px] font-medium text-slate-500 ring-1 ring-inset ring-slate-200 tabular-nums">
                    {exp.bullets.filter((b) => b.trim()).length} bullets
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeExperience(exp.id)}
                  className={removeBtnCls}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Job title / Role</label>
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) =>
                      updateExperience(exp.id, { role: e.target.value })
                    }
                    placeholder="Software Engineer"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Company</label>
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) =>
                      updateExperience(exp.id, { company: e.target.value })
                    }
                    placeholder="Northstar Cloud"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Location</label>
                  <input
                    type="text"
                    value={exp.location}
                    onChange={(e) =>
                      updateExperience(exp.id, { location: e.target.value })
                    }
                    placeholder="Remote / San Francisco, CA"
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={labelCls}>Start</label>
                    <input
                      type="text"
                      value={exp.start}
                      onChange={(e) =>
                        updateExperience(exp.id, { start: e.target.value })
                      }
                      placeholder="Jun 2023"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>End</label>
                    <input
                      type="text"
                      value={exp.end}
                      onChange={(e) =>
                        updateExperience(exp.id, { end: e.target.value })
                      }
                      placeholder="Present"
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-3.5">
                <p className={labelCls}>Bullet points</p>
                <StringListEditor
                  items={exp.bullets}
                  onChange={(bullets) => updateExperience(exp.id, { bullets })}
                  placeholder="Describe what you built, improved, or led..."
                  addLabel="Add bullet"
                  multiline
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Projects */}
      <section id="sec-projects" className={sectionCls} aria-labelledby="sec-projects-h">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="sec-projects-h" className={sectionTitleCls}>
              5. Projects
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Add personal, academic, or open-source projects — or import from GitHub.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {showGitHubImport && (
              <button
                type="button"
                onClick={() => setGithubOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                Import from GitHub
              </button>
            )}
            <button type="button" onClick={addProject} className={addBtnCls}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add project
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-4">
          {data.projects.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-200 px-4 py-3 text-xs text-slate-500">
              No projects added yet. Add one manually or pull your public repositories
              directly from GitHub.
            </p>
          )}
          {data.projects.map((proj, idx) => (
            <div
              key={proj.id}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  {proj.name.trim() || `Project ${idx + 1}`}
                </span>
                <button
                  type="button"
                  onClick={() => removeProject(proj.id)}
                  className={removeBtnCls}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Project name</label>
                  <input
                    type="text"
                    value={proj.name}
                    onChange={(e) =>
                      updateProject(proj.id, { name: e.target.value })
                    }
                    placeholder="DocuCheck CLI"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Link (optional)</label>
                  <input
                    type="url"
                    value={proj.link}
                    onChange={(e) =>
                      updateProject(proj.id, { link: e.target.value })
                    }
                    placeholder="https://github.com/username/repo"
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Tech stack (comma-separated)</label>
                  <input
                    type="text"
                    value={proj.tech.join(", ")}
                    onChange={(e) =>
                      updateProject(proj.id, {
                        tech: e.target.value.split(",").map((s) => s.trimStart()),
                      })
                    }
                    placeholder="TypeScript, Node.js, PostgreSQL"
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="mt-3.5">
                <p className={labelCls}>Bullet points</p>
                <StringListEditor
                  items={proj.bullets}
                  onChange={(bullets) => updateProject(proj.id, { bullets })}
                  placeholder="Describe the problem solved and technical highlights..."
                  addLabel="Add bullet"
                  multiline
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Education */}
      <section id="sec-education" className={sectionCls} aria-labelledby="sec-education-h">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="sec-education-h" className={sectionTitleCls}>
              6. Education
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Degrees, bootcamps, or relevant academic programs.
            </p>
          </div>
          <button type="button" onClick={addEducation} className={addBtnCls}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add education
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {data.education.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-200 px-4 py-3 text-xs text-slate-500">
              No education entries yet.
            </p>
          )}
          {data.education.map((edu, idx) => (
            <div
              key={edu.id}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  {edu.school.trim() || `Education ${idx + 1}`}
                </span>
                <button
                  type="button"
                  onClick={() => removeEducation(edu.id)}
                  className={removeBtnCls}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>School / University</label>
                  <input
                    type="text"
                    value={edu.school}
                    onChange={(e) =>
                      updateEducation(edu.id, { school: e.target.value })
                    }
                    placeholder="University of California, Davis"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Degree / Program</label>
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) =>
                      updateEducation(edu.id, { degree: e.target.value })
                    }
                    placeholder="B.S. in Computer Science"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Years</label>
                  <input
                    type="text"
                    value={edu.years}
                    onChange={(e) =>
                      updateEducation(edu.id, { years: e.target.value })
                    }
                    placeholder="2017 – 2021"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Notes (GPA, coursework, honors)</label>
                  <input
                    type="text"
                    value={edu.notes}
                    onChange={(e) =>
                      updateEducation(edu.id, { notes: e.target.value })
                    }
                    placeholder="GPA: 3.7/4.0 · Honors"
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Extras */}
      <section id="sec-extras" className={sectionCls} aria-labelledby="sec-extras-h">
        <h2 id="sec-extras-h" className={sectionTitleCls}>
          7. Extras
        </h2>
        <p className="mt-0.5 mb-3 text-xs text-slate-500">
          Certifications, awards, volunteer work, languages, or publications.
        </p>
        <StringListEditor
          items={data.extras}
          onChange={(extras) => onChange({ ...data, extras })}
          placeholder="AWS Certified Cloud Practitioner (2024)"
          addLabel="Add item"
        />
      </section>

      {showGitHubImport && (
        <GitHubImportModal
          open={githubOpen}
          onClose={() => setGithubOpen(false)}
          onImport={handleGitHubImport}
        />
      )}
    </div>
  );
}
