import { monthRange } from "./months.js";

const GITHUB_API = "https://api.github.com";
const EVENT_PAGE_SIZE = 100;
const MAX_EVENT_PAGES = 3;
export const EVENT_HISTORY_DAYS = 90;

export function normalizeGitHubUsername(username) {
  return username.trim().replace(/^@/, "");
}

export function monthForGitHubDate(dateString) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date(dateString));
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  return `${year}-${month}`;
}

function countPushedCommits(event) {
  const payloadSize = Number(event.payload?.size);
  if (Number.isInteger(payloadSize) && payloadSize >= 0) return payloadSize;
  return Array.isArray(event.payload?.commits) ? event.payload.commits.length : 0;
}

export function summarizeMonth(events, repositories, monthIndex, fetchedAt) {
  const targetMonth = `2026-${String(monthIndex + 1).padStart(2, "0")}`;
  const pushes = events.filter(
    (event) =>
      event.type === "PushEvent" &&
      typeof event.created_at === "string" &&
      monthForGitHubDate(event.created_at) === targetMonth,
  );
  const repoCounts = new Map();
  let commitCount = 0;

  for (const event of pushes) {
    const count = countPushedCommits(event);
    commitCount += count;
    const name = event.repo?.name;
    if (name && count > 0) repoCounts.set(name, (repoCounts.get(name) || 0) + count);
  }

  const topRepository = [...repoCounts.entries()]
    .sort((left, right) => right[1] - left[1])
    .map(([name, count]) => ({ name, count }))[0] || null;
  const repositoryByName = new Map(repositories.map((repository) => [repository.full_name, repository]));
  const languages = [...new Set(
    pushes
      .map((event) => repositoryByName.get(event.repo?.name)?.language)
      .filter(Boolean),
  )];

  let coverage = "unknown";
  if (fetchedAt) {
    const cutoff = new Date(fetchedAt);
    cutoff.setUTCDate(cutoff.getUTCDate() - EVENT_HISTORY_DAYS);
    const { start, end } = monthRange(monthIndex);
    if (start >= cutoff) coverage = "within-window";
    else if (end >= cutoff) coverage = "partial-window";
    else coverage = "outside-window";
  }

  return {
    commitCount,
    pushEvents: pushes.length,
    topRepository,
    languages,
    coverage,
  };
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!response.ok) {
    const error = new Error(response.status === 404
      ? "I can't find that GitHub username. Check the spelling?"
      : response.status === 403 || response.status === 429
        ? "GitHub's public API limit was reached. Try again later, or enter without code data."
        : `GitHub could not load this profile (HTTP ${response.status}). Try again, or enter without code data.`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export async function fetchGitHubYear(username) {
  const handle = normalizeGitHubUsername(username);
  if (!handle) throw new Error("Enter a GitHub username first.");

  const encodedHandle = encodeURIComponent(handle);
  const [profile, repositories, eventPages] = await Promise.all([
    fetchJson(`${GITHUB_API}/users/${encodedHandle}`),
    fetchJson(`${GITHUB_API}/users/${encodedHandle}/repos?type=public&sort=pushed&per_page=100`),
    Promise.all(
      Array.from({ length: MAX_EVENT_PAGES }, (_, index) =>
        fetchJson(`${GITHUB_API}/users/${encodedHandle}/events/public?per_page=${EVENT_PAGE_SIZE}&page=${index + 1}`),
      ),
    ),
  ]);

  const events = eventPages.flat().filter((event, index, all) =>
    all.findIndex((candidate) => candidate.id === event.id) === index,
  );
  return {
    username: profile.login,
    profile: {
      login: profile.login,
      avatarUrl: profile.avatar_url,
      publicRepos: profile.public_repos,
      profileUrl: profile.html_url,
    },
    repositories: repositories.filter((repository) => !repository.fork || repository.pushed_at),
    events,
    fetchedAt: new Date().toISOString(),
  };
}