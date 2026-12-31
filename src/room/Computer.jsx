import React from "react";

import { MONTHS } from "../lib/months.js";

function formatDate(date) {
  if (!date) return "Not yet fetched";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(date));
}

export default function Computer({ activity, event, month, onRefresh, profile, repositories, loading, refreshMessage }) {
  const hasProfile = Boolean(profile);
  const coverageCopy = {
    "outside-window": "This month is outside GitHub's roughly 90-day public event window. No zero is inferred.",
    "partial-window": "Only part of this month falls inside the available event window; this is not a full-month total.",
    "within-window": "This is a count from up to 300 recent public GitHub events, not a complete contribution history.",
    unknown: "Connect a GitHub username to see public activity. The peek mode does not use sample metrics.",
  }[activity.coverage];

  return (
    <div className="computer-panel">
      <div className="computer-panel-heading">
        <div>
          <p className="panel-kicker">PUBLIC GITHUB ACTIVITY / {String(month + 1).padStart(2, "0")}</p>
          <h2>{hasProfile ? `${profile.login}'s month` : "The public part of your year"}</h2>
        </div>
        {hasProfile && (
          <button className="button button-small button-outline" disabled={loading} onClick={onRefresh} type="button">
            {loading ? "Loading..." : "Refresh feed"}
          </button>
        )}
      </div>
      <p className="computer-month-label">{MONTHS[month]} 2026 <span>/</span> {event.title}</p>

      <div className="activity-count-card">
        <div>
          <p className="metric-label">PUBLIC COMMITS OBSERVED</p>
          <strong>{activity.coverage === "outside-window" || !hasProfile ? "--" : activity.commitCount}</strong>
        </div>
        <span className="metric-moon" aria-hidden="true" />
        <p className="metric-caption">
          {hasProfile && activity.coverage !== "outside-window"
            ? `${activity.pushEvents} public push events in the feed`
            : "This is a window, not a verdict."}
        </p>
      </div>

      {hasProfile ? (
        <div className="activity-details">
          <p className="activity-honesty-note">
            <span aria-hidden="true">i</span> {coverageCopy}
          </p>
          {activity.coverage !== "outside-window" && activity.commitCount > 0 ? (
            <div className="activity-stats-grid">
              <div className="activity-stat">
                <span>Most active repository</span>
                {activity.topRepository ? (
                  <a href={`https://github.com/${activity.topRepository.name}`} rel="noreferrer" target="_blank">
                    {activity.topRepository.name}
                    <small>{activity.topRepository.count} commits observed</small>
                  </a>
                ) : <strong>Not in the available feed</strong>}
              </div>
              <div className="activity-stat">
                <span>Languages in these repositories</span>
                <strong>{activity.languages.length ? activity.languages.join(", ") : "Not listed publicly"}</strong>
              </div>
            </div>
          ) : (
            <div className="quiet-month">
              <span className="quiet-moon" aria-hidden="true" />
              <div>
                <strong>{activity.coverage === "outside-window" ? "This page is out of range." : "A quiet public feed."}</strong>
                <p>{activity.coverage === "outside-window"
                  ? `GitHub only makes a recent event window available. ${MONTHS[month]} cannot be measured from this snapshot.`
                  : `No public commits appeared in the available event feed for ${MONTHS[month]}. Want to add what happened?`}</p>
              </div>
            </div>
          )}
          {refreshMessage && <p className="inline-status" role="status">{refreshMessage}</p>}
          <p className="fetch-stamp">Feed fetched {formatDate(profile.fetchedAt || null)}</p>
        </div>
      ) : (
        <div className="demo-empty-state">
          <span className="demo-terminal-cursor" aria-hidden="true">_</span>
          <p>
            This peek contains no personal data. Add a public GitHub username during setup to load
            real activity, repositories, and primary languages.
          </p>
        </div>
      )}

      <div className="repo-shelf">
        <div className="repo-shelf-heading">
          <span className="panel-kicker">PUBLIC REPOSITORIES</span>
          {hasProfile && <span className="repo-total">{profile.publicRepos} total</span>}
        </div>
        {!hasProfile ? (
          <p className="repo-empty">Your code stays yours until you connect a public profile.</p>
        ) : repositories.length === 0 ? (
          <p className="repo-empty">No public repositories were returned by GitHub.</p>
        ) : (
          <ul className="repo-list">
            {repositories.slice(0, 5).map((repository) => (
              <li key={repository.id}>
                <a href={repository.html_url} rel="noreferrer" target="_blank">{repository.name}</a>
                <span>{repository.language || "No primary language"}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="source-footnote">
        Source: <a href="https://docs.github.com/en/rest/activity/events" rel="noreferrer" target="_blank">GitHub public events API</a>.
        Activity beyond its retention window is not reconstructed.
      </p>
    </div>
  );
}