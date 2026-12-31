import React from "react";

export default function SkyWindow({ event }) {
  const local = event.visibility === "local";
  return (
    <div className="sky-window-panel">
      <div className={`visibility-tag ${local ? "visibility-local" : "visibility-elsewhere"}`}>
        <span aria-hidden="true">{local ? "Near your sky" : "Elsewhere"}</span>
        <span className="visibility-dot" />
        {event.visibilityLabel}
      </div>
      <p className="panel-kicker">{event.kind.toUpperCase()} / 2026</p>
      <h2>{event.title}</h2>
      <p className="event-date">{event.date}</p>

      <div className="event-facts">
        <p className="facts-label">THE SKY, PLAINLY</p>
        {event.facts.map((fact) => <p key={fact}>{fact}</p>)}
      </div>

      <blockquote className="sky-narration">
        <span className="narration-label">A NOTE FROM THE SKY</span>
        <p>{event.sky}</p>
      </blockquote>

      <div className="source-links">
        <a href={event.source.url} rel="noreferrer" target="_blank">
          Read the source <span aria-hidden="true">-&gt;</span>
        </a>
        {event.visibilitySource && (
          <a href={event.visibilitySource.url} rel="noreferrer" target="_blank">
            Local visibility source <span aria-hidden="true">-&gt;</span>
          </a>
        )}
      </div>
      <p className="sky-source-note">
        Astronomical facts and the sky's creative narration are kept separate. No uncredited space imagery is used.
      </p>
    </div>
  );
}