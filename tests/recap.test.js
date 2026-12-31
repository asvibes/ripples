import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import events2026 from "../src/data/events-2026.json" with { type: "json" };
import { monthForGitHubDate, summarizeMonth } from "../src/lib/github.js";
import { buildRoastLines, getYearObservations, makeClosingObservations } from "../src/lib/recap.js";
import { getStaleRepositorySuggestions } from "../src/lib/suggestions.js";

test("the sky almanac contains twelve sourced events, one per month", () => {
  assert.equal(events2026.length, 12);
  assert.deepEqual(events2026.map((event) => event.month), Array.from({ length: 12 }, (_, index) => index));
  for (const event of events2026) {
    assert.match(event.source.url, /^https:\/\//);
    assert.equal(event.facts.length, 2);
    assert.ok(event.sky.length > 0);
    assert.ok(["local", "elsewhere"].includes(event.visibility));
  }
});

test("public activity months use India time, including a UTC month boundary", () => {
  assert.equal(monthForGitHubDate("2026-01-31T19:00:00Z"), "2026-02");
  assert.equal(monthForGitHubDate("2026-01-31T18:29:00Z"), "2026-01");
});

test("monthly totals use GitHub push counts and keep the top repository and language", () => {
  const events = [
    { type: "PushEvent", created_at: "2026-01-04T09:00:00Z", payload: { size: 3 }, repo: { name: "sky/one" } },
    { type: "PushEvent", created_at: "2026-01-04T10:00:00Z", payload: { commits: [{}, {}] }, repo: { name: "sky/two" } },
    { type: "IssuesEvent", created_at: "2026-01-04T10:00:00Z", payload: { size: 50 }, repo: { name: "sky/one" } },
  ];
  const repositories = [
    { full_name: "sky/one", language: "JavaScript" },
    { full_name: "sky/two", language: "TypeScript" },
  ];
  const summary = summarizeMonth(events, repositories, 0, "2026-01-10T00:00:00.000Z");

  assert.equal(summary.commitCount, 5);
  assert.equal(summary.pushEvents, 2);
  assert.deepEqual(summary.topRepository, { name: "sky/one", count: 3 });
  assert.deepEqual(summary.languages.sort(), ["JavaScript", "TypeScript"]);
});

test("a cached month outside the public event window is not treated as a full-month total", () => {
  const summary = summarizeMonth([], [], 0, "2026-12-31T00:00:00.000Z");
  assert.equal(summary.coverage, "outside-window");
});

test("stale repository suggestions require a real push timestamp and confirmation", () => {
  const now = Date.parse("2026-12-31T00:00:00.000Z");
  const suggestions = getStaleRepositorySuggestions([
    { full_name: "user/old", pushed_at: "2026-08-01T00:00:00Z" },
    { full_name: "user/recent", pushed_at: "2026-12-01T00:00:00Z" },
    { full_name: "user/unknown" },
    { full_name: "user/archived", pushed_at: "2025-01-01T00:00:00Z", archived: true },
  ], now);
  assert.deepEqual(suggestions.map((repository) => repository.full_name), ["user/old"]);
});

test("roast and closing observations only use public events and confirmed user inputs", () => {
  const events = [
    { type: "PushEvent", created_at: "2026-04-01T00:00:00Z", payload: { size: 4 }, repo: { name: "user/project" } },
  ];
  const roast = buildRoastLines({
    events,
    goals: [{ title: "Side project", choice: "let-go" }],
    promise: { text: "Ship my site", kept: false },
    reply: "this must never appear in a roast",
  });
  assert.equal(roast.length, 4);
  assert.ok(roast.some((line) => line.includes("4 public commits")));
  assert.ok(roast.some((line) => line.includes("promise unfinished")));
  assert.ok(!roast.some((line) => line.includes("Ship my site")));
  assert.ok(!roast.join(" ").includes("this must never appear"));
  assert.deepEqual(makeClosingObservations(events).length, 3);
  assert.deepEqual(getYearObservations([]).repositories, []);
});

test("the empty demo never seeds personal GitHub metrics", async () => {
  const demo = JSON.parse(await readFile(new URL("../src/data/demo-year.json", import.meta.url), "utf8"));
  assert.equal(demo.mode, "empty-by-design");
  assert.equal("events" in demo, false);
  assert.equal("commits" in demo, false);
});
