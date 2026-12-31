import React, { useEffect } from "react";

const progressSteps = [
  "Opening the hand-checked 2026 sky almanac",
  "Lining up your selected city",
  "Keeping your journal close to home",
];

export default function BigBang({ onComplete }) {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(onComplete, reducedMotion ? 300 : 6500);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <main className="bigbang-screen" aria-label="Opening the observatory">
      <div className="bigbang-orbit orbit-one" aria-hidden="true" />
      <div className="bigbang-orbit orbit-two" aria-hidden="true" />
      <div className="bigbang-core" aria-hidden="true" />
      <div className="bigbang-stars" aria-hidden="true">
        {Array.from({ length: 36 }, (_, index) => <i key={index} style={{ "--i": index }} />)}
      </div>
      <section className="bigbang-copy">
        <p className="eyebrow">A LITTLE LIGHT, THEN THE WHOLE SKY</p>
        <h1>Finding your place<br />in the year.</h1>
        <div className="bigbang-steps">
          {progressSteps.map((text, index) => (
            <p key={text} style={{ animationDelay: `${0.8 + index * 1.25}s` }}>
              <span aria-hidden="true">0{index + 1}</span> {text}
            </p>
          ))}
        </div>
        <button className="button button-text bigbang-skip" onClick={onComplete}>
          Skip the stargazing <span aria-hidden="true">-&gt;</span>
        </button>
      </section>
    </main>
  );
}