// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  NOTRACK_KEY,
  newMilestones,
  optOutScript,
  track,
} from "@/lib/analytics";

const ID = "G-TEST123";
const disabled = () =>
  (window as unknown as Record<string, unknown>)[`ga-disable-${ID}`];
const visit = (search: string) => {
  history.replaceState(null, "", `/${search}`);
  new Function(optOutScript(ID))();
};

beforeEach(() => {
  localStorage.clear();
  delete (window as unknown as Record<string, unknown>)[`ga-disable-${ID}`];
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => {
  delete window.gtag;
  vi.restoreAllMocks();
});

describe("opt-out switch", () => {
  it("tracks by default", () => {
    visit("");
    expect(disabled()).toBeUndefined();
  });

  it("?notrack turns analytics off and remembers it", () => {
    visit("?notrack");
    expect(disabled()).toBe(true);
    expect(localStorage.getItem(NOTRACK_KEY)).toBe("1");
    delete (window as unknown as Record<string, unknown>)[`ga-disable-${ID}`];
    visit("");
    expect(disabled()).toBe(true);
  });

  it("?track turns it back on", () => {
    visit("?notrack");
    delete (window as unknown as Record<string, unknown>)[`ga-disable-${ID}`];
    visit("?track");
    expect(disabled()).toBeUndefined();
    expect(localStorage.getItem(NOTRACK_KEY)).toBeNull();
  });
});

describe("track", () => {
  it("sends a GA4 event when gtag is loaded", () => {
    window.gtag = vi.fn();
    track("plover_click", { where: "line" });
    expect(window.gtag).toHaveBeenCalledWith("event", "plover_click", {
      where: "line",
    });
  });

  it("does nothing without gtag", () => {
    expect(() => track("plover_click")).not.toThrow();
  });
});

describe("newMilestones", () => {
  it("reports each milestone once, including several at a jump", () => {
    const sent = new Set<number>();
    expect(newMilestones(0.1, sent)).toEqual([]);
    expect(newMilestones(0.6, sent)).toEqual([25, 50]);
    expect(newMilestones(0.3, sent)).toEqual([]);
    expect(newMilestones(0.998, sent)).toEqual([75, 100]);
    expect(newMilestones(1, sent)).toEqual([]);
  });
});
