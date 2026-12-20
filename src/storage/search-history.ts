import { historyLimit, type SearchEntry } from '../features/products/search-history';

const key = 'armin-market:search-history';

function valid(entry: unknown): entry is SearchEntry {
  return typeof entry === 'object' && entry !== null &&
    'term' in entry && typeof entry.term === 'string' && Boolean(entry.term.trim()) && entry.term.length <= 100 &&
    'count' in entry && typeof entry.count === 'number' && Number.isSafeInteger(entry.count) && entry.count > 0;
}

export function loadSearchHistory(): SearchEntry[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(data) ? data.filter(valid).slice(0, historyLimit) : [];
  } catch {
    return [];
  }
}

export function saveSearchHistory(entries: SearchEntry[]) {
  try {
    if (entries.length) localStorage.setItem(key, JSON.stringify(entries));
    else localStorage.removeItem(key);
  } catch {
    // Private browsing may allow in-memory history only.
  }
}

export function watchSearchHistory(sync: (entries: SearchEntry[]) => void) {
  function receive(event: StorageEvent) {
    if (event.key === key || event.key === null) sync(loadSearchHistory());
  }
  window.addEventListener('storage', receive);
  return () => window.removeEventListener('storage', receive);
}
