import { isId } from '../api/basic-guards';
import { recentLimit } from '../features/products/recent';

const key = 'armin-market:recent-products';

export function loadRecent(): number[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(data) ? [...new Set(data.filter(isId))].slice(0, recentLimit) : [];
  } catch {
    return [];
  }
}

export function saveRecent(ids: readonly number[]) {
  try {
    if (ids.length) localStorage.setItem(key, JSON.stringify(ids));
    else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function watchRecent(sync: (ids: number[]) => void) {
  function receive(event: StorageEvent) {
    if (event.key === key || event.key === null) sync(loadRecent());
  }
  window.addEventListener('storage', receive);
  return () => window.removeEventListener('storage', receive);
}
