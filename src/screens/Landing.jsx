import React from "react";

const starPositions = [
  [7, 14], [18, 8], [29, 21], [39, 12], [52, 18], [64, 7], [77, 15], [91, 10],
  [13, 34], [25, 42], [43, 34], [58, 39], [72, 31], [86, 42], [96, 29], [4, 53],
  [21, 59], [36, 50], [54, 60], [69, 53], [82, 63], [94, 55], [32, 72], [61, 75],
];

export default function Landing({ onBegin, onDemo, hasSavedStory }) {
  return (
    <main className="landing-screen">
      <div className="landing-sky" aria-hidden="true">
        {starPositions.map(([left, top], index) => (
          <span
            className={`sky-star ${index % 5 === 0 ? "sky-star-bright" : ""}`}
            key={`${left}-${top}`}
            style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${(index % 7) * -0.8}s` }}
          />
        ))}
        <span className="shooting-star" />
        <div className="distant-hill" />
        <div className="near-hill" />
        <div className="tiny-observer">
          <span className="observer-head" />
          <span className="observer-body" />
          <span className="observer-telescope" />
        </div>
      </div>

      <header className="landing-header">
        <a className="wordmark" href="#home" aria-label="Ripples home">
          <span className="wordmark-spark" aria-hidden="true">✦</span>
          RIPPLES
        </a>
        <span className="landing-edition">A FIELD NOTE FROM 2026</span>
      </header>

      <section className="landing-copy" aria-labelledby="landing-title">
        <p className="eyebrow"><span className="eyebrow-rule" /> YOUR YEAR, IN A DIFFERENT LIGHT</p>
        <h1 id="landing-title">
          Your 2026 happened.
          <span>The universe took notes.</span>
        </h1>
        <p className="landing-subtitle">
          Some of them are embarrassing. Come and see.
        </p>
        <div className="landing-actions">
          <button className="button button-primary landing-cta" onClick={onBegin}>
            <span>{hasSavedStory ? "Return to my observatory" : "Open my observatory"}</span>
            <span aria-hidden="true" className="button-arrow">-&gt;</span>
          </button>
          <button className="button button-text" onClick={onDemo}>
            Peek at my year <span aria-hidden="true">-&gt;</span>
          </button>
        </div>
        <p className="landing-privacy">
          Only public GitHub activity is requested. Your username goes to GitHub; your notes stay here.
        </p>
      </section>

      <div className="landing-footer" aria-hidden="true">
        <span>LOOK UP, THEN LOOK BACK</span>
        <span>EST. ONE VERY LONG ORBIT AGO</span>
      </div>
    </main>
  );
}