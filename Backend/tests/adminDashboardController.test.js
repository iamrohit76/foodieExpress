import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDateRangeFilter,
  calculateTrend,
  parseDateBoundary,
} from "../controllers/adminDashboardController.js";

test("parseDateBoundary parses YYYY-MM-DD in IST boundaries", () => {
  const start = parseDateBoundary("2026-12-08", false);
  const end = parseDateBoundary("2026-12-08", true);

  assert.equal(start.toISOString(), "2026-12-07T18:30:00.000Z");
  assert.equal(end.toISOString(), "2026-12-08T18:29:59.999Z");
  assert.equal(parseDateBoundary("invalid-date", false), null);
});

test("buildDateRangeFilter builds inclusive range filters", () => {
  const filter = buildDateRangeFilter("2026-12-01", "2026-12-08");
  assert.ok(filter.$gte instanceof Date);
  assert.ok(filter.$lte instanceof Date);
  assert.equal(buildDateRangeFilter("", ""), null);
});

test("calculateTrend handles zero baseline and percentage changes", () => {
  assert.deepEqual(calculateTrend(0, 0), {
    percent: 0,
    direction: "neutral",
    hasBaseline: false,
  });

  assert.deepEqual(calculateTrend(15, 0), {
    percent: null,
    direction: "up",
    hasBaseline: false,
  });

  assert.deepEqual(calculateTrend(150, 100), {
    percent: 50,
    direction: "up",
    hasBaseline: true,
  });

  assert.deepEqual(calculateTrend(75, 100), {
    percent: -25,
    direction: "down",
    hasBaseline: true,
  });
});
