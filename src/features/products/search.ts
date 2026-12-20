import { SORTS } from '../../types';
import type { ProductItem, SearchIndexEntry, Sort } from '../../types';
import { searchKey } from './search-key';

type SearchResult = { items: ProductItem[]; correction: string | null };

function exact(index: readonly SearchIndexEntry[], terms: string[], sort: Sort) {
  const inName = (entry: SearchIndexEntry): boolean => terms.every(term => entry.name.includes(term));
  const matches = index.filter(entry =>
    terms.every(term => entry.text.includes(term) || entry.categoryWords.includes(term)),
  );
  matches.sort((first, second) => {
    if (sort === 'name') return first.item.product.name.localeCompare(second.item.product.name, 'fa');
    return Number(inName(second)) - Number(inName(first));
  });
  return matches.map(entry => entry.item);
}

// One edit only. Short words allow swaps and repeated letters, avoiding guesses like نان → ران.
function nearby(term: string, word: string): boolean {
  if (Math.abs(term.length - word.length) > 1 || word.length < 3 || !/^\p{L}+$/u.test(word)) return false;
  let i = 0;
  while (i < term.length && term[i] === word[i]) i++;
  if (term.length === word.length) {
    if (i === term.length) return false;
    if (term[i] === word[i + 1] && term[i + 1] === word[i]) {
      return term.slice(i + 2) === word.slice(i + 2);
    }
    return term.length >= 4 && term.slice(i + 1) === word.slice(i + 1);
  }
  const [long, short] = term.length > word.length ? [term, word] : [word, term];
  if (word.length === 3 && long[i] !== long[i - 1] && long[i] !== long[i + 1]) return false;
  return long.slice(i + 1) === short.slice(i);
}

type Vocabulary = { candidates: Set<string>; compounds: Map<string, string> };
const vocabularies = new WeakMap<readonly SearchIndexEntry[], Vocabulary>();

function vocabulary(index: readonly SearchIndexEntry[]) {
  const cached = vocabularies.get(index);
  if (cached) return cached;
  // Match complete product names and category words, never prices, sizes or arbitrary tags.
  const candidates = new Set<string>();
  const compounds = new Map<string, string>();
  for (const entry of index) {
    const words = entry.name.split(' ');
    for (const word of [...words, ...entry.categoryWords]) candidates.add(word);
    for (const [i, word] of words.entries()) {
      const next = words[i + 1];
      if (next) compounds.set(word + next, word + ' ' + next);
    }
  }
  const result = { candidates, compounds };
  vocabularies.set(index, result);
  return result;
}

export function searchProducts(index: readonly SearchIndexEntry[], query: string, sort: Sort = SORTS[0]): SearchResult {
  const terms = searchKey(query).split(' ').filter(Boolean);
  if (!terms.length) return { items: [], correction: null };
  const items = exact(index, terms, sort);
  if (items.length || terms.length > 8) return { items, correction: null };

  const { candidates, compounds } = vocabulary(index);
  const corrected = terms.map(term => {
    if (term.length < 3 || term.length > 32 || !/^\p{L}+$/u.test(term) || candidates.has(term)) return term;
    const compound = compounds.get(term);
    if (compound) return compound;
    let match: string | undefined;
    for (const word of candidates) {
      if (!nearby(term, word)) continue;
      if (match) return term;
      match = word;
    }
    return match ?? term;
  });
  const correction = corrected.join(' ');
  if (correction === terms.join(' ')) return { items, correction: null };
  const alternatives = exact(index, correction.split(' '), sort);
  return { items: alternatives, correction: alternatives.length ? correction : null };
}

export function visibleProducts(index: readonly SearchIndexEntry[], query: string, sort: Sort = SORTS[0]): ProductItem[] {
  return searchProducts(index, query, sort).items;
}
