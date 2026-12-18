import { describe, expect, it } from "vitest";
import { formatInterval, review } from "./srs";

const fresh = { ease: 2.5, intervalDays: 0, reps: 0 };

describe("review", () => {
  it("schedules a new card for tomorrow on good", () => {
    const r = review(fresh, "good");
    expect(r).toMatchObject({ intervalDays: 1, reps: 1, status: "know" });
  });

  it("grows the interval by ease after the second repetition", () => {
    const r = review({ ease: 2.5, intervalDays: 6, reps: 2 }, "good");
    expect(r.intervalDays).toBe(15);
  });

  it("resets on again, lowers ease and marks the card as unknown", () => {
    const r = review({ ease: 2.5, intervalDays: 15, reps: 3 }, "again");
    expect(r).toMatchObject({ reps: 0, intervalDays: 0, status: "dont_know" });
    expect(r.ease).toBeCloseTo(2.3);
    expect(r.dueInDays).toBeLessThan(0.01);
  });

  it("never drops ease below 1.3", () => {
    expect(review({ ease: 1.3, intervalDays: 1, reps: 1 }, "again").ease).toBe(1.3);
    expect(review({ ease: 1.35, intervalDays: 1, reps: 1 }, "hard").ease).toBe(1.3);
  });

  it("marks hard as partial knowledge", () => {
    expect(review(fresh, "hard").status).toBe("partial");
  });
});

describe("formatInterval", () => {
  it("formats minutes, hours, days and months", () => {
    expect(formatInterval(10 / 1440)).toBe("10 min");
    expect(formatInterval(0.5)).toBe("12 h");
    expect(formatInterval(6)).toBe("6 d");
    expect(formatInterval(90)).toBe("3 mies.");
  });
});
