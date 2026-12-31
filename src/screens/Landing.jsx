import React from "react";
import GradientText from "../components/GradientText.jsx";
import PixelSnow from "../components/PixelSnow.jsx";

export default function Landing({ onBegin, onDemo, hasSavedStory }) {
  return (
    <main className="landing-screen">
      <div className="landing-sky" aria-hidden="true">
        <PixelSnow
          className="landing-pixel-snow"
          color="#ffffff"
          variant="snowflake"
          density={0.4}
          speed={1}
          wind={0.25}
          flakeSize={1}
          pixelSize={2}
          glow={1.15}
          mouseInteraction
          sway={0.3}
          twinkle={0.1}
          accumulate={false}
          depth={0.6}
          brightness={1}
          fade={0}
          opacity={1}
          intro
          lightMode={false}
        />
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
          <GradientText
            className="landing-title-gradient"
            colors={["#5227FF", "#FF9FFC", "#B497CF"]}
            animationSpeed={5.5}
            variant="linear"
            glow={0}
          >
            Every little moment of 2026 is tucked away in the universe’s archive.
          </GradientText>
        </h1>
        <p className="landing-subtitle">
          Not all of these were my finest moments. Enter at your own risk.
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
