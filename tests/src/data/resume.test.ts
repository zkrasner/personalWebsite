import { describe, expect, it } from "vitest";
import { jobs } from "@/data/resume";

const RANGE = /^[A-Z][a-z]{2} \d{4} — ([A-Z][a-z]{2} \d{4}|Present)$/;

describe("resume jobs", () => {
  it("has unique company keys", () => {
    const keys = jobs.map((j) => j.companyKey);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it.each(jobs)("$company: dates read 'Mon YYYY — Mon YYYY|Present'", (j) => {
    expect(j.overallDates).toMatch(RANGE);
    for (const r of j.roles) expect(r.dates).toMatch(RANGE);
  });

  it.each(jobs)("$company: role keys are unique", (j) => {
    const keys = j.roles.map((r) => r.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it.each(jobs)("$company: bullets have no em-dashes", (j) => {
    for (const r of j.roles)
      for (const b of r.bullets) expect(b.text).not.toContain("—");
  });
});
