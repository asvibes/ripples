import React, { useState } from "react";
import cities from "../data/cities.json";

export default function Setup({ onBack, onLaunch, onDemo, loading, error }) {
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState("");
  const [city, setCity] = useState(cities[0].id);

  function submitUsername(event) {
    event.preventDefault();
    setStep(2);
  }

  function submitCity(event) {
    event.preventDefault();
    if (username.trim()) onLaunch(username, city);
    else onDemo(city);
  }

  return (
    <main className="setup-screen">
      <header className="setup-header">
        <button className="button button-text back-button" onClick={step === 1 ? onBack : () => setStep(1)}>
          <span aria-hidden="true">&lt;-</span> Back
        </button>
        <a className="wordmark" href="#home" onClick={(event) => { event.preventDefault(); onBack(); }}>
          <span className="wordmark-spark" aria-hidden="true">✦</span> RIPPLES
        </a>
        <span className="setup-step-label">A SMALL ARRIVAL</span>
      </header>

      <div className="setup-card">
        <div className="setup-progress" aria-label={`Step ${step} of 2`}>
          {[1, 2].map((number) => (
            <span
              key={number}
              className={`progress-star ${step >= number ? "progress-star-lit" : ""}`}
              aria-hidden="true"
            >
              *
            </span>
          ))}
          <span className="progress-copy">STEP {step} OF 2</span>
        </div>

        {step === 1 ? (
          <form onSubmit={submitUsername}>
            <p className="eyebrow">FIRST, THE IMPORTANT BIT</p>
            <h1>Where do you leave your code?</h1>
            <p className="setup-description">
              Just your public GitHub username. We never ask for a password or sign-in.
            </p>
            <label className="field-label" htmlFor="github-username">GitHub username</label>
            <div className="username-field">
              <span aria-hidden="true">@</span>
              <input
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                id="github-username"
                maxLength={39}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="your-handle"
                spellCheck="false"
                value={username}
              />
            </div>
            <button className="button button-primary setup-submit" type="submit">
              {username.trim() ? "Next: pick your sky" : "Continue without GitHub"}
              <span aria-hidden="true" className="button-arrow">-&gt;</span>
            </button>
            <p className="setup-footnote">Only public repositories and public activity are requested.</p>
          </form>
        ) : (
          <form onSubmit={submitCity}>
            <p className="eyebrow">YOUR PLACE IN THE DARK</p>
            <h1>Which sky is yours?</h1>
            <p className="setup-description">
              A city helps us label what is close and what happened elsewhere. No GPS, ever.
            </p>
            <label className="field-label" htmlFor="city">Choose a city</label>
            <div className="select-wrap">
              <select id="city" onChange={(event) => setCity(event.target.value)} value={city}>
                {cities.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}, {option.country}
                  </option>
                ))}
              </select>
              <span aria-hidden="true">v</span>
            </div>
            <p className="city-note">
              New Delhi is the first checked city. Sky visibility notes are based on published eclipse maps
              and observing guidance, not your device location.
            </p>
            {error && (
              <div className="setup-error" role="alert">
                <span>{error}</span>
                <button className="button button-text" disabled={loading} type="button" onClick={() => onLaunch(username, city)}>
                  Retry
                </button>
                <button className="button button-text" disabled={loading} type="button" onClick={() => onDemo(city)}>
                  Enter without code data
                </button>
              </div>
            )}
            <button className="button button-primary setup-submit" disabled={loading} type="submit">
              {loading ? "Finding your public activity..." : username.trim() ? "These are mine. Launch" : "Enter observatory without code data"}
              {!loading && <span aria-hidden="true" className="button-arrow">-&gt;</span>}
            </button>
            <p className="setup-footnote">Your notes, goals, and letter stay in this browser.</p>
          </form>
        )}
      </div>

      <p className="setup-bottom-note" aria-live="polite">
        {error ? "Your observatory is still here when you are ready." : "No account to create. No secret keys to share."}
      </p>
    </main>
  );
}