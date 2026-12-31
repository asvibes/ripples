import React from "react";

export default function Plant({ month, watered, onWater }) {
  return (
    <button
      aria-label={watered ? "Plant watered this visit" : "Water the plant"}
      aria-pressed={watered}
      className={`room-plant plant-stage-${Math.min(5, Math.floor(month / 2))} ${watered ? "plant-watered" : ""}`}
      onClick={onWater}
      title={watered ? "A little greener now" : "A small surprise: water the plant"}
      type="button"
    >
      <span className="plant-leaf plant-leaf-left" />
      <span className="plant-leaf plant-leaf-center" />
      <span className="plant-leaf plant-leaf-right" />
      <span className="plant-stem" />
      <span className="plant-pot" />
      <span className="plant-water" aria-hidden="true">{watered ? "thank you" : "tap to water"}</span>
    </button>
  );
}