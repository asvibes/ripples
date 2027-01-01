import React from "react";

import { MONTHS } from "../lib/months.js";

export default function Calendar({ currentMonth, events, visited, onChoose }) {
  return (
    <div className="calendar-panel">
      <p className="panel-kicker">THE YEAR, ALL AT ONCE</p>
      <h2>Pick a month to wander into.</h2>
      <p className="panel-intro">
        Every tile has a real sky event. A little check means you have already stopped there.
      </p>
      <div className="month-grid" role="group" aria-label="Months of 2026">
        {events.map((event, index) => (
          <button
            aria-pressed={currentMonth === index}
            className={`month-tile ${currentMonth === index ? "month-tile-current" : ""} ${visited.includes(index) ? "month-tile-visited" : ""}`}
            key={event.month}
            onClick={() => onChoose(index)}
            type="button"
          >
            <span className="month-tile-top">
              <span className="month-number">{String(index + 1).padStart(2, "0")}</span>
              <span className="month-marker" aria-label={visited.includes(index) ? "Visited" : "Not visited"}>
                {visited.includes(index) ? "v" : event.icon}
              </span>
            </span>
            <span className="month-tile-name">{MONTHS[index]}</span>
            <span className="month-tile-event">{event.title}</span>
          </button>
        ))}
      </div>
      <p className="calendar-key">
        <span className="calendar-key-mark">v</span> Visited
        <span className="calendar-key-dot" /> Sky event
      </p>
    </div>
  );
}
