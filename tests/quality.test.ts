import assert from "node:assert/strict";
import { it } from "node:test";
import { assessResume } from "../src/lib/resume-quality.ts";
import { createEmptyResume, createSampleResume } from "../src/lib/resume.ts";

it("guides an empty draft through a project with a qualitative outcome", () => {
  const draft = createEmptyResume();
  assert.equal(assessResume(draft).total, 0);
  draft.basics.name = "Alex";
  draft.basics.email = "alex@example.org";
  assert.equal(assessResume(draft).tip?.target, "quality-add-project");
  draft.projects.push({ id: "booking", name: "Booking app", tech: [], link: "", bullets: ["Built a booking app"] });
  const before = assessResume(draft);
  assert.deepEqual([before.completeness, before.clarity, before.evidence], [30, 30, 20]);
  assert.equal(before.tip?.target, "proj-detail-booking");
  draft.projects[0].bullets[0] += " that let student clubs reserve rehearsal rooms.";
  assert.equal(assessResume(draft).total, 100);
  assert.equal(assessResume(draft).tip, null);
});

it("counts coursework and volunteer contributions without paid employment", () => {
  const draft = createEmptyResume();
  draft.education.push({ id: "course", school: "City College", degree: "", years: "", notes: "Designed a survey for local residents." });
  assert.equal(assessResume(draft).evidence, 40);
  draft.education = [];
  draft.extras = ["Volunteer tutor who prepared lessons for adult learners."];
  assert.equal(assessResume(draft).evidence, 40);
});

it("directs experienced applicants to an incomplete role", () => {
  const draft = createSampleResume();
  draft.experience[1].bullets = [];
  assert.equal(assessResume(draft).tip?.target, "exp-detail-exp-2");
});
