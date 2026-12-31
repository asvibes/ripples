import React from "react";

import { makeClosingObservations } from "../lib/recap.js";

export default function SkyLetter({ events, notes, reply, onReply, onBack }) {
  const observations = makeClosingObservations(events, notes);

  function downloadReply() {
    const content = [
      "A reply to the sky - Ripples, 2026",
      "",
      reply.trim() || "(No reply written.)",
      "",
      `Saved on ${new Date().toLocaleDateString()}.`,
    ].join("\n");
    const file = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "my-reply-to-the-sky-2026.txt";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className="letter-panel" aria-labelledby="letter-title">
      <p className="panel-kicker">THE LAST PAGE / DECEMBER 2026</p>
      <h2 id="letter-title">A letter from the sky</h2>
      <div className="letter-paper">
        <p className="letter-salutation">Dear you,</p>
        {observations.length > 0 ? (
          <ul className="letter-observations">
            {observations.map((fact) => <li key={fact}>{fact}</li>)}
          </ul>
        ) : (
          <p>
            I could not see the whole of your year from public data, and I will not pretend I did.
            The quiet parts belong to you.
          </p>
        )}
        <p>
          The telescope has a small field of view. It cannot tell me what you carried, changed,
          or quietly decided to leave behind. If you want, this page can hold the part you choose
          to tell me.
        </p>
        <p className="letter-signoff">Still here,<br />The sky</p>
      </div>

      <label className="field-label" htmlFor="sky-reply">Your reply</label>
      <textarea
        className="journal-textarea letter-reply"
        id="sky-reply"
        maxLength={2000}
        onChange={(event) => onReply(event.target.value)}
        placeholder="You can leave a few words here. Or none."
        value={reply}
      />
      <div className="letter-privacy">
        <span aria-hidden="true">LOCAL</span>
        This reply is saved only in this browser. Clearing browser data removes the saved copy.
      </div>
      <div className="letter-actions">
        <button className="button button-dark" onClick={downloadReply} type="button">
          Download your reply
        </button>
        <button className="button button-text" onClick={onBack} type="button">
          Walk back into the room
        </button>
      </div>
      <p className="ending-whisper">See you in 2027.</p>
    </section>
  );
}