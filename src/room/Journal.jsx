import React, { useEffect, useMemo, useState } from "react";
import cities from "../data/cities.json";
import { MONTHS } from "../lib/months.js";
import { getStaleRepositorySuggestions } from "../lib/suggestions.js";
import Roast from "../ending/Roast.jsx";
import SkyLetter from "../ending/SkyLetter.jsx";

const TABS = [
  { id: "month", label: "This month" },
  { id: "unfinished", label: "Unfinished" },
  { id: "ending", label: "The last page" },
];

function newGoalId() {
  return globalThis.crypto?.randomUUID?.() || `goal-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function Journal({ month, story, onPatch, onBackToRoom, onChooseDecember, forceEnding }) {
  const [tab, setTab] = useState("month");
  const [goalTitle, setGoalTitle] = useState("");
  const [showLetter, setShowLetter] = useState(false);
  const december = month === 11;
  const city = cities.find((option) => option.id === story.city) || cities[0];
  const staleRepositories = useMemo(
    () => getStaleRepositorySuggestions(story.repositories || []),
    [story.repositories],
  );
  const existingGoalNames = new Set((story.goals || []).map((goal) => goal.repository || goal.title));
  const suggestedRepositories = staleRepositories.filter((repository) => !existingGoalNames.has(repository.full_name));

  useEffect(() => {
    if (!december) setTab("month");
  }, [december]);

  useEffect(() => {
    if (forceEnding && december) {
      setTab("ending");
      setShowLetter(false);
    }
  }, [december, forceEnding]);

  function updateNote(value) {
    onPatch({ notes: { ...story.notes, [month]: value } });
  }

  function addGoal(event) {
    event.preventDefault();
    const title = goalTitle.trim();
    if (!title) return;
    onPatch({ goals: [...(story.goals || []), { id: newGoalId(), title, origin: "typed", choice: null }] });
    setGoalTitle("");
  }

  function addRepository(repository) {
    onPatch({
      goals: [...(story.goals || []), {
        id: newGoalId(),
        title: repository.name,
        repository: repository.full_name,
        origin: "github",
        choice: null,
      }],
    });
  }

  function updateGoal(id, choice) {
    onPatch({
      goals: (story.goals || []).map((goal) => goal.id === id ? { ...goal, choice } : goal),
    });
  }

  function removeGoal(id) {
    onPatch({ goals: (story.goals || []).filter((goal) => goal.id !== id) });
  }

  function updatePromiseText(text) {
    onPatch({ promise: { ...story.promise, text } });
  }

  function updatePromiseChoice(kept) {
    onPatch({ promise: { ...story.promise, kept } });
  }

  return (
    <div className="journal-panel">
      <div className="journal-heading">
        <div>
          <p className="panel-kicker">THE THINGS DATA CANNOT KEEP</p>
          <h2>A place for what you remember.</h2>
        </div>
        <span className="journal-location">{city.name} / 2026</span>
      </div>

      <div className="journal-tabs" role="tablist" aria-label="Journal pages">
        {TABS.map((item) => (
          <button
            aria-selected={tab === item.id}
            aria-controls={`journal-panel-${item.id}`}
            className={`journal-tab ${tab === item.id ? "journal-tab-active" : ""}`}
            id={`journal-tab-${item.id}`}
            disabled={item.id === "ending" && !december}
            key={item.id}
            onClick={() => setTab(item.id)}
            role="tab"
            type="button"
          >
            {item.label}
            {item.id === "ending" && <span className="ribbon-mark">12</span>}
          </button>
        ))}
      </div>

      {tab === "month" && (
        <section aria-labelledby="journal-tab-month" className="journal-page" id="journal-panel-month" role="tabpanel">
          <div className="journal-date-line">
            <span>{MONTHS[month].toUpperCase()}</span>
            <span>PAGE {String(month + 1).padStart(2, "0")} / 12</span>
          </div>
          <label className="field-label" htmlFor="monthly-note">What happened that code could not tell us?</label>
          <textarea
            className="journal-textarea"
            id="monthly-note"
            maxLength={280}
            onChange={(event) => updateNote(event.target.value)}
            placeholder="A small detail, a change of plan, a thing you want to remember..."
            value={story.notes?.[month] || ""}
          />
          <div className="note-footer">
            <span>{story.notes?.[month]?.length || 0} / 280</span>
            <span>Saved in this browser as you type</span>
          </div>
          <div className="promise-card">
            <div className="promise-card-title">
              <span className="promise-star" aria-hidden="true">*</span>
              <div>
                <strong>What did you swear you'd do?</strong>
                <p>A promise you made to yourself. Leave blank if you would rather.</p>
              </div>
            </div>
            <input
              className="text-input"
              maxLength={180}
              onChange={(event) => updatePromiseText(event.target.value)}
              placeholder="A plan, a project, a maybe..."
              value={story.promise?.text || ""}
            />
            {story.promise?.text?.trim() && (
              <div className="promise-choice" role="group" aria-label="Did you keep this promise?">
                <button
                  aria-pressed={story.promise.kept === true}
                  className={story.promise.kept === true ? "choice-selected" : ""}
                  onClick={() => updatePromiseChoice(true)}
                  type="button"
                >
                  I did
                </button>
                <button
                  aria-pressed={story.promise.kept === false}
                  className={story.promise.kept === false ? "choice-selected" : ""}
                  onClick={() => updatePromiseChoice(false)}
                  type="button"
                >
                  Not this time
                </button>
              </div>
            )}
          </div>
          <p className="music-note">No music starts in the background. This observatory keeps its own quiet.</p>
        </section>
      )}

      {tab === "unfinished" && (
        <section aria-labelledby="journal-tab-unfinished" className="journal-page unfinished-page" id="journal-panel-unfinished" role="tabpanel">
          <div className="unfinished-intro">
            <span className="dusty-box" aria-hidden="true">?</span>
            <div>
              <h3>Still on the shelf?</h3>
              <p>Add a goal or confirm a quiet repository. You decide what deserves another orbit.</p>
            </div>
          </div>

          <form className="goal-form" onSubmit={addGoal}>
            <label className="sr-only" htmlFor="goal-title">Add a personal goal</label>
            <input
              className="text-input"
              id="goal-title"
              maxLength={120}
              onChange={(event) => setGoalTitle(event.target.value)}
              placeholder="Something you meant to do..."
              value={goalTitle}
            />
            <button className="button button-small button-dark" disabled={!goalTitle.trim()} type="submit">Add goal</button>
          </form>

          {suggestedRepositories.length > 0 && (
            <div className="repo-suggestions">
              <p className="suggestions-title">Possible quiet projects <span>from public repository dates</span></p>
              {suggestedRepositories.slice(0, 6).map((repository) => (
                <div className="suggestion-row" key={repository.id}>
                  <div>
                    <strong>{repository.full_name}</strong>
                    <span>Last pushed {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(repository.pushed_at))}</span>
                  </div>
                  <button className="button button-small button-outline" onClick={() => addRepository(repository)} type="button">
                    Confirm
                  </button>
                </div>
              ))}
              <p className="suggestion-caveat">GitHub's last-pushed date is only a prompt. Nothing is added until you confirm it.</p>
            </div>
          )}

          <div className="goal-list" aria-live="polite">
            {(story.goals || []).length === 0 ? (
              <p className="goals-empty">Nothing on this shelf yet. You can leave it empty.</p>
            ) : (story.goals || []).map((goal) => (
              <article className="goal-item" key={goal.id}>
                <div className="goal-title">
                  <span className="goal-origin">{goal.origin === "github" ? "GITHUB" : "YOUR NOTE"}</span>
                  <strong>{goal.repository || goal.title}</strong>
                  <span className="goal-choice-label">{goal.choice ? goal.choice.replace("-", " ") : "Choose a direction"}</span>
                </div>
                <div className="goal-actions" role="group" aria-label={`Choose what to do with ${goal.title}`}>
                  <button aria-pressed={goal.choice === "revive"} className={goal.choice === "revive" ? "goal-action-selected" : ""} onClick={() => updateGoal(goal.id, "revive")} type="button">Revive</button>
                  <button aria-pressed={goal.choice === "let-go"} className={goal.choice === "let-go" ? "goal-action-selected" : ""} onClick={() => updateGoal(goal.id, "let-go")} type="button">Let go</button>
                  <button aria-label={`Remove ${goal.title}`} className="goal-remove" onClick={() => removeGoal(goal.id)} type="button">Remove</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === "ending" && december && (
        <section aria-labelledby="journal-tab-ending" className="journal-page closing-page" id="journal-panel-ending" role="tabpanel">
          <div className="ending-switch" role="group" aria-label="Year-end pages">
            <button className={!showLetter ? "ending-switch-active" : ""} onClick={() => setShowLetter(false)} type="button">The roast</button>
            <button className={showLetter ? "ending-switch-active" : ""} onClick={() => setShowLetter(true)} type="button">The letter</button>
          </div>
          {showLetter ? (
            <SkyLetter
              events={story.events || []}
              notes={story.notes || {}}
              onBack={onBackToRoom}
              onReply={(reply) => onPatch({ reply })}
              reply={story.reply || ""}
            />
          ) : (
            <div className="roast-wrap">
              <Roast events={story.events || []} goals={story.goals || []} promise={story.promise} />
              {story.reply && <p className="reply-privacy-reminder">Your reply stays yours; it is never part of the roast.</p>}
            </div>
          )}
        </section>
      )}

      {!december && (
        <button className="skip-ending-link" onClick={() => { setTab("ending"); onChooseDecember(); }} type="button">
          Skip to December's ending <span aria-hidden="true">-&gt;</span>
        </button>
      )}
      {december && tab === "ending" && (
        <button className="ending-room-link" onClick={onBackToRoom} type="button">
          Walk back into the room
        </button>
      )}
    </div>
  );
}