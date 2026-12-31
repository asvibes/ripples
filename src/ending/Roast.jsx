import React, { useState } from "react";
import roasts from "../data/roasts.json";
import { buildRoastLines } from "../lib/recap.js";

export default function Roast({ events, goals, promise }) {
  const [active, setActive] = useState(false);
  const [lineIndex, setLineIndex] = useState(0);
  const lines = buildRoastLines({ events, goals, promise });

  if (!active) {
    return (
      <div className="roast-invitation">
        <span className="roast-stamp" aria-hidden="true">ONLY IF YOU MEAN IT</span>
        <p>The roast uses only public push counts and goals or promises you marked unfinished. Your reply to the sky is never used.</p>
        <button className="button button-dark" onClick={() => { setLineIndex(0); setActive(true); }} type="button">
          Roast me, gently
        </button>
      </div>
    );
  }

  const line = lines.length > 0 ? lines[lineIndex % lines.length] : null;
  const isKind = lineIndex % lines.length === lines.length - 1 && lines.length > 0;

  return (
    <div className="roast-card" aria-live="polite">
      <div className="roast-card-top">
        <span className="roast-stamp">A VERY SMALL ROAST</span>
        <span aria-hidden="true" className="roast-spark">**</span>
      </div>
      {line ? (
        <>
          <p className={`roast-line ${isKind ? "roast-kind" : ""}`}>{line}</p>
          <span className="roast-page">{String(lineIndex + 1).padStart(2, "0")} / {lines.length}</span>
          <div className="roast-actions">
            <button className="button button-dark" onClick={() => setLineIndex((index) => (index + 1) % lines.length)} type="button">
              One more
            </button>
            <button className="button button-text" onClick={() => setActive(false)} type="button">
              Enough, be nice
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="roast-line roast-kind">Nothing in the numbers supports a roast just now. I'm not going to make one up.</p>
          <p className="roast-no-data">No public activity or unfinished promise was available to tease.</p>
          <button className="button button-text" onClick={() => setActive(false)} type="button">Close the roast</button>
        </>
      )}
      <span className="roast-postmark" aria-hidden="true">{roasts.kind[0]}</span>
    </div>
  );
}