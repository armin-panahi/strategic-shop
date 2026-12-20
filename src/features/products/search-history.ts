import { searchKey } from './search-key';

export const historyLimit = 8;
export type SearchEntry = { term: string; count: number };

export function rememberSearch(history: SearchEntry[], text: string): SearchEntry[] {
  const term = text.trim().replace(/\s+/g, ' ');
  const key = searchKey(term);
  if (!key || term.length > 100) return history;
  const previous = history.find(entry => searchKey(entry.term) === key);
  return [
    { term, count: (previous?.count ?? 0) + 1 },
    ...history.filter(entry => entry !== previous),
  ].slice(0, historyLimit);
}

export function frequentSearches(history: SearchEntry[]) {
  return history.filter(entry => entry.count > 1)
    .sort((a, b) => b.count - a.count)
    .slice(0, 4)
    .map(entry => entry.term);
}
