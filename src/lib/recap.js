import { monthForGitHubDate } from "./github.js";

function pushedCommitCount(event) {
  const size = Number(event.payload?.size);
  if (Number.isInteger(size) && size >= 0) return size;
  return Array.isArray(event.payload?.commits) ? event.payload.commits.length : 0;
}

export function getYearObservations(events = []) {
  const pushes = events.filter((event) => event.type === "PushEvent" && pushedCommitCount(event) > 0);
  const repositories = new Map();
  const months = new Set();
  let commits = 0;

  for (const event of pushes) {
    const count = pushedCommitCount(event);
    commits += count;
    if (event.repo?.name) repositories.set(event.repo.name, (repositories.get(event.repo.name) || 0) + count);
    if (event.created_at) months.add(monthForGitHubDate(event.created_at));
  }

  return {
    commits,
    pushEvents: pushes.length,
    activeMonths: months.size,
    repositories: [...repositories.entries()]
      .sort((left, right) => right[1] - left[1])
      .map(([name, count]) => ({ name, count })),
  };
}

export function buildRoastLines({ events = [], goals = [], promise = { text: "", kept: null } }) {
  const lines = [];
  const letGoCount = goals.filter((goal) => goal.choice === "let-go").length;
  const observations = getYearObservations(events);

  if (observations.commits > 0) {
    lines.push(`You made ${observations.commits} public commits in the feed I could see. The stars noticed; your README may still be waiting for a sequel.`);
  }
  if (letGoCount > 0) {
    lines.push(`You put ${letGoCount} ${letGoCount === 1 ? "goal" : "goals"} in the let-go pile. That is not a roadmap; it is a very tidy museum.`);
  }
  if (promise.text?.trim() && promise.kept === false) {
    lines.push("What did you swear you'd do? You marked that promise unfinished; even a comet has a better follow-through schedule.");
  }
  if (lines.length > 0) {
    lines.push("You showed up to look at the year honestly. That counts as a real beginning.");
  }

  return lines;
}

export function makeClosingObservations(events = [], notes = {}) {
  const observations = getYearObservations(events);
  const facts = observations.commits > 0
    ? [`${observations.commits} public commits appeared in the activity feed available to this observatory.`]
    : [];
  if (observations.repositories[0]) {
    facts.push(`${observations.repositories[0].name} was the most active repository in that feed.`);
  }
  if (observations.activeMonths > 0) {
    facts.push(`The feed showed public pushes in ${observations.activeMonths} ${observations.activeMonths === 1 ? "month" : "months"}.`);
  }
  const monthsWithNotes = Object.keys(notes).filter((month) => notes[month]?.trim()).length;
  if (monthsWithNotes > 0) {
    facts.push(`You left personal notes in ${monthsWithNotes} ${monthsWithNotes === 1 ? "month" : "months"} of the journal.`);
  }
  return facts.slice(0, 3);
}
