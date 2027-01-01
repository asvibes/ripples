import React, { useEffect, useRef, useState } from "react";
import SpecularButton from "../components/SpecularButton.jsx";
import events from "../data/events-2026.json";
import Calendar from "../room/Calendar.jsx";
import Character from "../room/Character.jsx";
import Computer from "../room/Computer.jsx";
import Journal from "../room/Journal.jsx";
import PixelArtSprite from "../room/PixelArtSprite.jsx";
import Plant from "../room/Plant.jsx";
import SkyWindow from "../room/SkyWindow.jsx";
import { BOOKSHELF_SPRITE } from "../room/bookshelfSprite.js";
import { COMPUTER_DESK_SPRITE, OBSERVATORY_WINDOW_SPRITE } from "../room/sprites.js";
import { MONTHS } from "../lib/months.js";

const OBJECTS = [
  { id: "calendar", label: "Calendar", sub: "12 months" },
  { id: "computer", label: "Computer", sub: "Your public code" },
  { id: "window", label: "Window", sub: "The sky outside" },
  { id: "journal", label: "Journal", sub: "The things you remember" },
];
const MOBILE_OBJECTS = [
  { id: "window", label: "Window" },
  { id: "computer", label: "Computer" },
  { id: "journal", label: "Journal" },
];

const WALL_WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

function getWallCalendarDays(month) {
  const firstDay = new Date(Date.UTC(2026, month, 1));
  const firstVisibleDay = new Date(Date.UTC(2026, month, 1 - firstDay.getUTCDay()));
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(firstVisibleDay);
    date.setUTCDate(firstVisibleDay.getUTCDate() + index);
    return {
      dateKey: date.toISOString(),
      day: date.getUTCDate(),
      inMonth: date.getUTCMonth() === month,
    };
  });
}

function getWallCalendarEventDay(event) {
  return Number(event?.date.match(/\b(\d{1,2}),\s*2026\b/)?.[1]);
}

export default function Room({
  story,
  demoMode,
  month,
  event,
  monthlyActivity,
  onMonthChange,
  patchStory,
  onBack,
  onRefresh,
  onSignOut,
  refreshMessage,
  storageWarning,
  loading,
}) {
  const [activePanel, setActivePanel] = useState("calendar");
  const [lampDimmed, setLampDimmed] = useState(false);
  const [watered, setWatered] = useState(false);
  const [plantMessage, setPlantMessage] = useState("");
  const [forceEnding, setForceEnding] = useState(false);
  const [mobileArea, setMobileArea] = useState("window");
  const openerRef = useRef(null);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const previousMonth = (month + 11) % 12;
  const nextMonth = (month + 1) % 12;
  const isBusy = monthlyActivity.coverage === "within-window" && monthlyActivity.commitCount > 0;
  const isQuiet = monthlyActivity.coverage === "within-window" && monthlyActivity.commitCount === 0;
  const wallCalendarDays = getWallCalendarDays(month);
  const wallCalendarEventDay = getWallCalendarEventDay(event);

  useEffect(() => {
    if (activePanel) {
      closeRef.current?.focus();
    } else {
      openerRef.current?.focus();
    }
  }, [activePanel]);

  useEffect(() => {
    if (!activePanel) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [activePanel]);

  function openPanel(panel, source) {
    openerRef.current = source?.currentTarget || document.activeElement;
    setActivePanel(panel);
  }

  function closePanel() {
    setActivePanel(null);
  }

  function pickMonth(index) {
    onMonthChange(index);
    setActivePanel(null);
  }

  function jumpToEnding() {
    openerRef.current = document.activeElement;
    setForceEnding((value) => value + 1);
    onMonthChange(11);
    setActivePanel("journal");
  }

  function waterPlant() {
    setWatered(true);
    setPlantMessage("The plant says thanks.");
    window.setTimeout(() => setPlantMessage(""), 2200);
  }

  function handleDialogKeyDown(event) {
    if (event.key === "Escape") {
      closePanel();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = dialogRef.current?.querySelectorAll(
      'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable?.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  const panelTitle = {
    calendar: "The calendar",
    computer: "Your digital journey",
    window: "The universe's journey",
    journal: "The journal",
  }[activePanel];

  return (
    <main className={`room-screen ${lampDimmed ? "room-dimmed" : ""}`}>
      <header className="room-topbar">
        <button className="room-brand" onClick={onBack} type="button" aria-label="Return to the Ripples landing page">
          <span>RIPPLES</span>
        </button>
        <div className="room-month-control">
          <button aria-label={`Previous month: ${MONTHS[previousMonth]}`} className="month-step-button" onClick={() => onMonthChange(previousMonth)} type="button">&lt;</button>
          <button aria-label={`Open calendar, currently ${MONTHS[month]}`} className="current-month-button" onClick={(event) => openPanel("calendar", event)} type="button">
            <span>{MONTHS[month]}</span><small>2026</small>
          </button>
          <button aria-label={`Next month: ${MONTHS[nextMonth]}`} className="month-step-button" onClick={() => onMonthChange(nextMonth)} type="button">&gt;</button>
        </div>
        <div className="room-topbar-end">
          {demoMode ? <span className="demo-pill">PEEK MODE</span> : story.profile ? <span className="room-handle">@{story.username}</span> : <span className="demo-pill">NO GITHUB DATA</span>}
          <SpecularButton
            className="room-header-action"
            size="sm"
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
            onClick={jumpToEnding}
          >
            Skip to the ending
          </SpecularButton>
          <SpecularButton
            className="room-header-action"
            size="sm"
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
            onClick={() => {
              if (window.confirm("Sign out and remove this browser's saved GitHub activity, notes, and recap?")) {
                onSignOut();
              }
            }}
          >
            Sign out
          </SpecularButton>
        </div>
      </header>

      <div className="room-scroll">
        <section className="room-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-rule" /> THE OBSERVATORY / 2026</p>
            <h1>{story.visited?.length ? `${MONTHS[month]}, under another sky.` : "Welcome back to 2026."}</h1>
            <p className="room-connection">
              {story.visited?.length ? event.sky : "Choose any month on the calendar. The rest of the room will follow."}
            </p>
          </div>
          <div className="year-progress" aria-label={`${story.visited?.length || 0} of 12 months visited`}>
            <span>{String(story.visited?.length || 0).padStart(2, "0")}</span>
            <i> / 12 MONTHS</i>
          </div>
        </section>

        {storageWarning && <p className="room-alert" role="status">{storageWarning}</p>}

        <section className={`room-scene ${lampDimmed ? "scene-lamp-dimmed" : ""}`} data-month={month} aria-label="Illustrated observatory room">
          <div className="scene-wall">
            <div className="wall-trim wall-trim-left" />
            <div className="wall-trim wall-trim-right" />
            <div className="wall-shelf">
              <span className="shelf-book shelf-book-one" />
              <span className="shelf-book shelf-book-two" />
              <span className="shelf-jar" />
              <span className="shelf-label">FIELD NOTES</span>
            </div>
            <div className="wall-lamp">
              <span className="lamp-cord" />
              <button
                aria-pressed={lampDimmed}
                className="lamp-shade"
                onClick={() => setLampDimmed((value) => !value)}
                title={lampDimmed ? "Turn the lamp back up" : "Dim the lamp"}
                type="button"
              >
                <span className="sr-only">{lampDimmed ? "Turn the lamp back up" : "Dim the lamp"}</span>
              </button>
            </div>

            <button className="room-object window-object" onClick={(event) => openPanel("window", event)} type="button">
              <PixelArtSprite className="window-pixel-art" sprite={OBSERVATORY_WINDOW_SPRITE} trimTransparent />
              <span className="object-label"><span className="object-index">01 / WINDOW</span><span className="object-arrow">-&gt;</span></span>
              <span className="window-caption">{event.kind.toUpperCase()} / {event.date.toUpperCase()}</span>
            </button>

            <div className="calendar-hanging">
              <button aria-label={`Open calendar dashboard; wall calendar shows ${MONTHS[month]} 2026.`} className="room-object wall-calendar" onClick={(event) => openPanel("calendar", event)} type="button">
              <span className="calendar-rings"><i /><i /><i /></span>
              <span className="wall-calendar-artwork"><img src="/images/calendar-florals.webp" alt="" /></span>
              <span className="wall-calendar-head">{MONTHS[month]} <small>2026</small></span>
              <span className="wall-calendar-weekdays" aria-hidden="true">
                {WALL_WEEKDAYS.map((weekday, index) => <i key={`${weekday}-${index}`}>{weekday}</i>)}
              </span>
              <span className="wall-calendar-dates" aria-hidden="true">
                {wallCalendarDays.map((calendarDate) => {
                  const isEventDate = calendarDate.inMonth && calendarDate.day === wallCalendarEventDay;
                  const classes = [
                    "wall-calendar-date",
                    calendarDate.inMonth ? "" : "wall-calendar-date-outside",
                    isEventDate ? "wall-calendar-date-event" : "",
                    isEventDate && story.visited?.includes(month) ? "wall-calendar-date-visited" : "",
                  ].filter(Boolean).join(" ");
                  return (
                    <span className={classes} key={calendarDate.dateKey}>
                      {calendarDate.day}
                      {isEventDate && <i className="wall-calendar-event-dot" />}
                    </span>
                  );
                })}
              </span>
              <span className="wall-calendar-event-note" aria-hidden="true">{event.title}</span>
              <span className="object-label"><span className="object-index">02 / CALENDAR</span><span className="object-arrow">-&gt;</span></span>
              </button>
            </div>

            <div className="desk-area">
              <button className="room-object desk-object" onClick={(event) => openPanel("computer", event)} type="button">
                <PixelArtSprite className="desk-pixel-art" sprite={COMPUTER_DESK_SPRITE} />
                <span className="object-label"><span className="object-index">03 / COMPUTER</span><span className="object-arrow">-&gt;</span></span>
              </button>
            </div>

            <Plant month={month} onWater={waterPlant} watered={watered} />
            {plantMessage && <span className="plant-toast" role="status">{plantMessage}</span>}

            <button aria-label="Open the journal from the bookshelf" className="room-object journal-object" onClick={(event) => openPanel("journal", event)} type="button">
              <PixelArtSprite className="bookshelf-pixel-art" sprite={BOOKSHELF_SPRITE} trimTransparent />
              <span className="object-label"><span className="object-index">04 / JOURNAL</span><span className="object-arrow">-&gt;</span></span>
            </button>

            <Character busy={isBusy} dimmed={lampDimmed} sleepy={isQuiet} />
            <div className="floor-rug" aria-hidden="true"><span /></div>
          </div>
          <div className="scene-floor" aria-hidden="true">
            <div className="floor-line floor-line-one" />
            <div className="floor-line floor-line-two" />
            <span className="floor-caption">TAKE YOUR TIME. THE SKY IS NOT GOING ANYWHERE.</span>
          </div>
        </section>

        <section className="mobile-observatory" aria-label="Observatory areas">
          <nav className="mobile-area-tabs" role="tablist" aria-label="Choose an observatory area">
            {MOBILE_OBJECTS.map((object) => (
              <button
                aria-selected={mobileArea === object.id}
                className={mobileArea === object.id ? "mobile-area-tab mobile-area-tab-active" : "mobile-area-tab"}
                id={`mobile-tab-${object.id}`}
                key={object.id}
                onClick={() => setMobileArea(object.id)}
                role="tab"
                type="button"
              >
                {object.label}
              </button>
            ))}
          </nav>
          <div
            aria-labelledby={`mobile-tab-${mobileArea}`}
            className={`mobile-area-card mobile-area-card-${mobileArea}`}
            data-month={month}
            id="mobile-area-panel"
            role="tabpanel"
          >
            <div className={`mobile-area-art${mobileArea === "window" || mobileArea === "computer" || mobileArea === "journal" ? " mobile-area-art-sprite" : ""}`} aria-hidden="true">
              {mobileArea === "window" ? (
                <PixelArtSprite className="mobile-pixel-sprite" sprite={OBSERVATORY_WINDOW_SPRITE} trimTransparent />
              ) : mobileArea === "computer" ? (
                <PixelArtSprite className="mobile-pixel-sprite" sprite={COMPUTER_DESK_SPRITE} />
              ) : mobileArea === "journal" ? (
                <PixelArtSprite className="mobile-pixel-sprite" sprite={BOOKSHELF_SPRITE} trimTransparent />
              ) : (
                <>
                  <span className="mobile-art-orbit" />
                  <span className="mobile-art-moon" />
                  <span className="mobile-art-horizon" />
                  <span className="mobile-art-symbol">*</span>
                </>
              )}
            </div>
            {mobileArea === "window" && (
              <div className="mobile-area-copy">
                <p className="panel-kicker">{event.kind.toUpperCase()} / {event.date.toUpperCase()}</p>
                <h2>{event.title}</h2>
                <p className="mobile-area-detail">{event.visibilityLabel}</p>
                <p className="mobile-area-narration">{event.sky}</p>
                <button className="button button-small button-dark" onClick={(source) => openPanel("window", source)} type="button">
                  Open the window <span aria-hidden="true">-&gt;</span>
                </button>
              </div>
            )}
            {mobileArea === "computer" && (
              <div className="mobile-area-copy">
                <p className="panel-kicker">PUBLIC ACTIVITY / {MONTHS[month].toUpperCase()}</p>
                <h2>{story.profile ? `${story.username}'s public feed` : "No sample stats here."}</h2>
                <p className="mobile-area-detail">
                  {!story.profile
                    ? "Peek mode has no GitHub account or invented numbers."
                    : monthlyActivity.coverage === "outside-window"
                      ? "GitHub's public events window does not reach this month."
                      : monthlyActivity.coverage === "partial-window"
                        ? `${monthlyActivity.commitCount} public commits observed in a partial-month feed snapshot.`
                        : monthlyActivity.coverage === "within-window"
                          ? `${monthlyActivity.commitCount} public commits observed in the recent event feed.`
                          : "No public event snapshot is available."}
                </p>
                <button className="button button-small button-dark" onClick={(source) => openPanel("computer", source)} type="button">
                  Open the computer <span aria-hidden="true">-&gt;</span>
                </button>
              </div>
            )}
            {mobileArea === "journal" && (
              <div className="mobile-area-copy">
                <p className="panel-kicker">YOUR JOURNAL / {MONTHS[month].toUpperCase()}</p>
                <h2>{story.notes?.[month]?.trim() ? "A note you left yourself." : "This page is still yours."}</h2>
                <p className="mobile-area-detail">
                  {story.notes?.[month]?.trim() || "Add a note, keep an unfinished goal, or leave the page blank."}
                </p>
                <button className="button button-small button-dark" onClick={(source) => openPanel("journal", source)} type="button">
                  Open the journal <span aria-hidden="true">-&gt;</span>
                </button>
              </div>
            )}
          </div>
        </section>

        <nav className="room-object-nav" aria-label="Places in the observatory">
          {OBJECTS.map((object, index) => (
            <button className={`object-nav-item object-nav-${object.id}`} key={object.id} onClick={(event) => openPanel(object.id, event)} type="button">
              <span className="object-nav-number">0{index + 1}</span>
              <span className="object-nav-text"><strong>{object.label}</strong><small>{object.sub}</small></span>
              <span className="object-nav-arrow" aria-hidden="true">-&gt;</span>
            </button>
          ))}
        </nav>
        <footer className="room-footer">
          <span>NOT A DASHBOARD. A PLACE TO REMEMBER.</span>
          <span>PUBLIC DATA / PRIVATE NOTES / REAL SKY</span>
        </footer>
      </div>

      {activePanel && (
        <div className="room-modal-backdrop" onClick={closePanel} onKeyDown={handleDialogKeyDown} role="presentation">
          <section
            aria-labelledby="room-modal-title"
            aria-modal="true"
            className={`room-modal room-modal-${activePanel}`}
            onClick={(event) => event.stopPropagation()}
            onKeyDown={handleDialogKeyDown}
            ref={dialogRef}
            role="dialog"
          >
            <div className="room-modal-header">
              <div>
                <p className="panel-kicker">{MONTHS[month].toUpperCase()} / 2026</p>
                <h2 id="room-modal-title">{panelTitle}</h2>
              </div>
              <button aria-label={`Close ${panelTitle}`} className="modal-close" onClick={closePanel} ref={closeRef} type="button">X</button>
            </div>
            {activePanel === "calendar" && (
              <Calendar currentMonth={month} events={events} visited={story.visited || []} onChoose={pickMonth} />
            )}
            {activePanel === "computer" && (
              <Computer
                activity={monthlyActivity}
                event={event}
                fetchedAt={story.fetchedAt}
                loading={loading}
                month={month}
                onRefresh={onRefresh}
                profile={story.profile ? { ...story.profile, fetchedAt: story.fetchedAt } : null}
                refreshMessage={refreshMessage}
                repositories={story.repositories || []}
              />
            )}
            {activePanel === "window" && <SkyWindow event={event} />}
            {activePanel === "journal" && (
              <Journal
                forceEnding={forceEnding}
                month={month}
                onBackToRoom={closePanel}
                onChooseDecember={() => onMonthChange(11)}
                onPatch={patchStory}
                story={story}
              />
            )}
          </section>
        </div>
      )}
    </main>
  );
}
