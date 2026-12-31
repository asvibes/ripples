import React from "react";
import GradientText from "../components/GradientText.jsx";
import PixelSnow from "../components/PixelSnow.jsx";
import SpecularButton from "../components/SpecularButton.jsx";

export default function Landing({ onBegin, onDemo }) {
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
          RIPPLES
        </a>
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
          <SpecularButton
            className="landing-cta"
            size="lg"
            radius={18}
            tint="#ffffff"
            tintOpacity={0.04}
            textColor="#f5f5f5"
            lineColor="#ffffff"
            baseColor="#525252"
            intensity={1}
            idleIntensity={0.35}
            shineSize={10}
            shineFade={34}
            thickness={1.2}
            glow={1}
            followMouse
            proximity={250}
            onClick={onBegin}
          >
            Unlock the night sky
          </SpecularButton>
          <button className="button button-text" onClick={onDemo}>
            Peek at my year
          </button>
        </div>
        <p className="landing-privacy">
          Only public GitHub activity is requested. Your username goes to GitHub; your notes stay here.
        </p>
      </section>

    </main>
  );
}
