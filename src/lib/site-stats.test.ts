import { describe, expect, it } from "vitest";
import { createdInLast, growth, weekly } from "./site-stats";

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

describe("growth", () => {
  it("returns the running total for every day of the window, ending at the current total, so the sparkline climbs to the real count", () => {
    const series = growth(days, 10, 4, "2026-11-29");
    expect(series).toEqual([6, 6, 6, 10]);
  });

  it("starts from the lists created before the window, so a quiet month is a flat line rather than a drop to zero", () => {
    expect(growth(days, 10, 3, "2026-11-10")).toEqual([3, 3, 3]);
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
