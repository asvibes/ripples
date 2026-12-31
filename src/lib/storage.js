export const STORAGE_KEY = "ripples:2026:v1";

export function createEmptyStory() {
  return {
    username: "",
    city: "new-delhi",
    profile: null,
    events: [],
    repositories: [],
    fetchedAt: null,
    notes: {},
    goals: [],
    promise: { text: "", kept: null },
    reply: "",
    visited: [],
  };
}

export function readStory() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return { story: createEmptyStory(), warning: "", writeBlocked: false };

    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object") {
      throw new TypeError("Saved story is not an object.");
    }

    return {
      story: { ...createEmptyStory(), ...parsed },
      warning: "",
      writeBlocked: false,
    };
  } catch (error) {
    console.error("Could not read the saved Ripples journal.", error);
    return {
      story: createEmptyStory(),
      warning: "Your saved journal could not be read. A fresh journal is open; check browser storage before leaving.",
      writeBlocked: true,
    };
  }
}

export function writeStory(story) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(story));
}