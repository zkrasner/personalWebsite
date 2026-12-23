import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { projects } from "@/data/projects";

const prose = (p: (typeof projects)[number]) => [
  p.tagline,
  p.description,
  ...(p.problem ?? []),
  ...(p.approach ?? []),
  ...(p.outcomes ?? []),
  ...(p.sections ?? []).flatMap((s) => [s.heading, s.body]),
  ...(p.screenshots ?? []).flatMap((s) => [s.alt, s.caption ?? ""]),
];

describe("projects data", () => {
  it("has unique slugs", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it.each(projects)("$slug: dates are YYYY-MM", (p) => {
    for (const d of [p.startDate, p.endDate].filter(Boolean)) {
      expect(d).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
    }
  });

  it.each(projects)("$slug: image files exist in public/", (p) => {
    const shots = (p.screenshots ?? []).map((s) => s.src);
    for (const img of [p.coverImage, p.systemDesign, ...shots].filter(
      Boolean,
    )) {
      expect(existsSync(join("public", img!))).toBe(true);
    }
  });

  it.each(projects)("$slug: prose has no em-dashes", (p) => {
    for (const text of prose(p)) expect(text).not.toContain("—");
  });
});
