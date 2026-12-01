import { describe, expect, it } from "vitest";
import { createdInLast, weekly } from "./site-stats";

const days = [
  { date: "2026-11-02", lists: 3 },
  { date: "2026-11-20", lists: 2 },
  { date: "2026-11-23", lists: 1 },
  { date: "2026-11-29", lists: 4 },
];

describe("createdInLast", () => {
  it("adds only the lists from the last n days counting today, so the pill's weekly delta never includes older lists", () => {
    expect(createdInLast(days, 7, "2026-11-29")).toBe(5);
    expect(createdInLast(days, 30, "2026-11-29")).toBe(10);
  });

  it("is zero when nothing was created in the window, so the pill can hide the delta instead of claiming growth", () => {
    expect(createdInLast(days, 7, "2026-12-20")).toBe(0);
  });
});

describe("weekly", () => {
  it("groups lists into Monday weeks including empty ones, so gaps in activity show as empty bars", () => {
    expect(weekly(days, "2026-11-29")).toEqual([
      { week: "2026-11-02", lists: 3 },
      { week: "2026-11-09", lists: 0 },
      { week: "2026-11-16", lists: 2 },
      { week: "2026-11-23", lists: 5 },
    ]);
  });

  it("returns nothing without history, so the chart is left out", () => {
    expect(weekly([], "2026-11-29")).toEqual([]);
  });
});
