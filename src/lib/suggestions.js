const NINETY_DAYS = 90 * 24 * 60 * 60 * 1000;

export function getStaleRepositorySuggestions(repositories, now = Date.now()) {
  return repositories
    .filter((repository) => {
      if (!repository.pushed_at || repository.archived) return false;
      const pushedAt = Date.parse(repository.pushed_at);
      return Number.isFinite(pushedAt) && now - pushedAt > NINETY_DAYS;
    })
    .sort((left, right) => Date.parse(left.pushed_at) - Date.parse(right.pushed_at));
}