import React, { useEffect } from "react";
import LightTunnel from "../components/LightTunnel.jsx";

export default function BigBang({ onComplete }) {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(onComplete, reducedMotion ? 300 : 6500);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <main className="bigbang-screen" aria-label="Opening the observatory">
      <LightTunnel
        className="bigbang-tunnel"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        cableColor="#ffffff"
        pulseColor="#ffffff"
        cableCount={56}
        pulseDensity={0.5}
        flowDirection="inward"
        mouseInteraction
        clickSurge
        tunnelColor="#ffffff"
        tunnelOpacity={0}
        speed={0.1}
        pulseSpeed={2}
        pulseLength={0.28}
        pulseBlend={0.6}
        pulseWidth={1}
        thickness={0.35}
        rimWidth={0.15}
        waviness={0.3}
        sway={0.5}
        bend={0.4}
        glow={1}
        size={1}
        fadeNear={0.5}
        fadeFar={2}
        brightness={1}
        colorVariance
        grain={false}
        mouseStrength={0.1}
        intro
        lightMode={false}
      />
    </main>
  );
}
