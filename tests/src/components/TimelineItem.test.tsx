// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import TimelineItem from "@/components/TimelineItem";
import type { Job } from "@/data/resume";

afterEach(cleanup);

const job = (overallDates: string): Job => ({
  company: "Co",
  companyKey: "co",
  description: "",
  location: "",
  overallDates,
  roles: [{ title: "Eng", key: "eng", dates: overallDates, bullets: [] }],
});

describe("TimelineItem", () => {
  it("pulses for a current job", () => {
    const { container } = render(
      <TimelineItem job={job("Sep 2026 — Present")} />,
    );
    expect(container.firstElementChild!.classList).toContain("is-current");
  });

  it("does not pulse for a past job", () => {
    const { container } = render(
      <TimelineItem job={job("Jan 2021 — Jun 2026")} />,
    );
    expect(container.firstElementChild!.classList).not.toContain("is-current");
  });
});
