import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import events2026 from "./data/events-2026.json";
import { fetchGitHubYear, summarizeMonth } from "./lib/github.js";
import { createEmptyStory, readStory, STORAGE_KEY, writeStory } from "./lib/storage.js";
import BigBang from "./screens/BigBang.jsx";
import Landing from "./screens/Landing.jsx";
import Room from "./screens/Room.jsx";
import Setup from "./screens/Setup.jsx";

export default function App() {
  const [stored, setStored] = useState(readStory);
  const [page, setPage] = useState(() =>
    storedHasGitHubData(stored.story) ? "room" : "landing",
  );
  const [month, setMonth] = useState(0);
  const [demoMode, setDemoMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [setupError, setSetupError] = useState("");
  const [refreshMessage, setRefreshMessage] = useState("");
  const [storageWarning, setStorageWarning] = useState(stored.warning);
  const [storageWriteBlocked, setStorageWriteBlocked] = useState(stored.writeBlocked);
  const sessionGeneration = useRef(0);

  const story = stored.story;
  const monthEvent = events2026[month];
  const visibleStory = useMemo(() => demoMode
    ? { ...story, username: "", profile: null, events: [], repositories: [], fetchedAt: null }
    : story, [demoMode, story]);
  const monthlyActivity = useMemo(
    () => summarizeMonth(visibleStory.events || [], visibleStory.repositories || [], month, visibleStory.fetchedAt),
    [month, visibleStory],
  );

  useEffect(() => {
    if (storageWriteBlocked) return;
    try {
      writeStory(story);
      setStorageWarning("");
    } catch (error) {
      console.error("Could not save the Ripples journal in this browser.", error);
      setStorageWarning("Browser storage is unavailable. Your notes may not be saved if you leave this page.");
    }
  }, [story, storageWriteBlocked]);

  const patchStory = useCallback((changes) => {
    setStorageWriteBlocked(false);
    setStored((current) => ({ ...current, story: { ...current.story, ...changes } }));
  }, []);

  const selectMonth = useCallback((nextMonth) => {
    setMonth(nextMonth);
    setStored((current) => {
      const visited = current.story.visited || [];
      return {
        ...current,
        story: {
          ...current.story,
          visited: visited.includes(nextMonth) ? visited : [...visited, nextMonth],
        },
      };
    });
  }, []);

  const beginLaunch = useCallback(async (username, city) => {
    setSetupError("");
    setRefreshMessage("");
    setLoading(true);
    try {
      const data = await fetchGitHubYear(username);
      patchStory({
        ...data,
        city,
        visited: story.visited || [],
      });
      setDemoMode(false);
      setMonth(0);
      setPage("bigbang");
      return true;
    } catch (error) {
      setSetupError(error instanceof Error ? error.message : "GitHub could not load this profile. Try again.");
      return false;
    } finally {
      setLoading(false);
    }
  }, [patchStory, story.visited]);

  const enterWithoutCode = useCallback((username = "", city = "new-delhi") => {
    patchStory({
      username: username.trim().replace(/^@/, ""),
      city,
      profile: null,
      events: [],
      repositories: [],
      fetchedAt: null,
    });
    setDemoMode(false);
    setSetupError("");
    setMonth(0);
    setPage("room");
  }, [patchStory]);

  const startDemo = useCallback(() => {
    setDemoMode(true);
    setMonth(0);
    setPage("room");
  }, []);

  const refreshGitHub = useCallback(async () => {
    if (!story.username) {
      setRefreshMessage("Add a GitHub username in Setup to load public activity.");
      return;
    }
    const generation = sessionGeneration.current;
    setRefreshMessage("");
    setLoading(true);
    try {
      const data = await fetchGitHubYear(story.username);
      if (generation !== sessionGeneration.current) return;
      patchStory({ ...data, city: story.city });
      setDemoMode(false);
      setRefreshMessage("Public GitHub data refreshed.");
    } catch (error) {
      if (generation === sessionGeneration.current) {
        setRefreshMessage(error instanceof Error ? error.message : "GitHub could not refresh this profile.");
      }
    } finally {
      if (generation === sessionGeneration.current) setLoading(false);
    }
  }, [patchStory, story.city, story.username]);

  const signOut = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error("Could not clear the saved Ripples journal during sign out.", error);
      setStorageWarning("Sign out could not clear this browser's saved data. You are still signed in; please try again.");
      return;
    }

    sessionGeneration.current += 1;
    setStored({ story: createEmptyStory(), warning: "", writeBlocked: false });
    setStorageWriteBlocked(true);
    setStorageWarning("");
    setSetupError("");
    setRefreshMessage("");
    setLoading(false);
    setDemoMode(false);
    setMonth(0);
    setPage("landing");
  }, []);

  const enterRoom = useCallback(() => setPage("room"), []);

  if (page === "landing") {
    return (
      <Landing
        hasSavedStory={storedHasGitHubData(story)}
        onBegin={() => {
          setSetupError("");
          setDemoMode(false);
          setPage(storedHasGitHubData(story) ? "room" : "setup");
        }}
        onDemo={startDemo}
      />
    );
  }

  if (page === "setup") {
    return (
      <Setup
        error={setupError}
        loading={loading}
        onBack={() => setPage("landing")}
        onDemo={(city = story.city) => enterWithoutCode("", city)}
        onLaunch={beginLaunch}
      />
    );
  }

  if (page === "bigbang") {
    return <BigBang onComplete={enterRoom} />;
  }

  return (
    <Room
      demoMode={demoMode}
      event={monthEvent}
      month={month}
      monthlyActivity={monthlyActivity}
      onBack={() => { setPage("landing"); setDemoMode(false); }}
      onMonthChange={selectMonth}
      onRefresh={refreshGitHub}
      onSignOut={signOut}
      patchStory={patchStory}
      refreshMessage={refreshMessage}
      story={visibleStory}
      storageWarning={storageWarning}
      loading={loading}
    />
  );
}

function storedHasGitHubData(story) {
  return Boolean(story.profile && story.fetchedAt);
}