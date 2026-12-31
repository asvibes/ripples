import React from "react";

export default function Character({ busy, sleepy, dimmed }) {
  return (
    <div
      aria-label={sleepy ? "Your observatory guide is resting" : busy ? "Your observatory guide is busy coding" : "Your observatory guide is here"}
      className={`room-guide ${sleepy ? "guide-sleepy" : ""} ${busy ? "guide-busy" : ""} ${dimmed ? "guide-glasses" : ""}`}
      role="img"
    >
      <span className="guide-speech" aria-hidden="true">
        {sleepy ? "a quiet month..." : busy ? "one more commit..." : "pick a month"}
      </span>
      <span className="guide-hair" />
      <span className="guide-face"><i /><i /></span>
      <span className="guide-scarf" />
      <span className="guide-coat" />
      <span className="guide-shoes" />
    </div>
  );
}