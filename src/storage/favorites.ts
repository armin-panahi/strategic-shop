import { isId } from '../api/basic-guards';

const key = 'armin-market:favorites';

export function readFavorites(raw: string | null): number[] {
  try {
    const data: unknown = JSON.parse(raw ?? '[]');
    return Array.isArray(data) ? [...new Set(data.filter(isId))] : [];
  } catch {
    return [];
  }
}

export function loadFavorites() {
  try {
    return readFavorites(localStorage.getItem(key));
  } catch {
    return [];
  }
}

export function saveFavorites(ids: readonly number[]) {
  try {
    if (ids.length) localStorage.setItem(key, JSON.stringify(ids));
    else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function watchFavorites(sync: (ids: number[]) => void) {
  function receive(event: StorageEvent) {
    if (event.key === key || event.key === null) sync(loadFavorites());
  }
  window.addEventListener('storage', receive);
  return () => window.removeEventListener('storage', receive);
}
