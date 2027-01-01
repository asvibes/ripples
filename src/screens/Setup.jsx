import React, { useRef, useState } from "react";
import cities from "../data/cities.json";
import Crosshair from "../components/Crosshair.jsx";
import Lightfall from "../components/Lightfall.jsx";
import SpecularButton from "../components/SpecularButton.jsx";

export default function Setup({ onBack, onLaunch, onDemo, loading, error }) {
  const setupRef = useRef(null);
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
    <main className="setup-screen" ref={setupRef}>
      <Lightfall
        className="setup-lightfall"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        colors={["#ffffff"]}
        backgroundColor="#94a3b8"
        speed={0.3}
        streakCount={2}
        streakWidth={0.8}
        twinkle={0.3}
        backgroundGlow={0.1}
        headGlow={0.6}
        bloom={0.35}
        mouseInteraction={false}
        holdToWarp
        intro
        streakLength={1}
        density={0.6}
        glow={1}
        depth={0.5}
        zoom={3}
        mouseStrength={0.4}
        mouseRadius={0.45}
        lens={0.5}
        fade={0}
        lightMode={false}
      />
      <Crosshair
        containerRef={setupRef}
        color="#ffffff"
        targetEffect="lock"
        thickness={1}
        opacity={0.85}
        smoothing={0.35}
        showCoordinates
        lineStyle="solid"
        blendMode="normal"
        gap={0}
        fade={0}
        clickPulse
        hideCursor={false}
      />
      <header className="setup-header">
        <SpecularButton className="back-button" size="sm" onClick={step === 1 ? onBack : () => setStep(1)}>
          Back
        </SpecularButton>
        <span className="setup-step-label">A SMALL ARRIVAL</span>
      </header>

      <div className="setup-card">
        <div className="setup-progress" aria-label={`Step ${step} of 2`}>
          {[1, 2].map((number) => (
            <span
              key={number}
              className={`progress-number ${step >= number ? "progress-number-lit" : ""}`}
              aria-hidden="true"
            >
              {String(number).padStart(2, "0")}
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
            <SpecularButton className="setup-submit" size="lg" type="submit">
              {username.trim() ? "Next: pick your sky" : "Continue without GitHub"}
            </SpecularButton>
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
                <SpecularButton className="setup-fallback" size="sm" disabled={loading} type="button" onClick={() => onDemo(city)}>
                  Enter without code data
                </SpecularButton>
              </div>
            )}
            <SpecularButton className="setup-submit" size="lg" disabled={loading} type="submit">
              {loading ? "Finding your public activity..." : username.trim() ? "These are mine. Launch" : "Enter observatory without code data"}
            </SpecularButton>
            <p className="setup-footnote">Your notes, goals, and letter stay in this browser.</p>
          </form>
        )}
      </div>

    </main>
  );
}
