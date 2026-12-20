import { create } from 'zustand';
import { rememberSearch, type SearchEntry } from '../features/products/search-history';
import { loadSearchHistory, saveSearchHistory, watchSearchHistory } from '../storage/search-history';

type HistoryState = {
  entries: SearchEntry[];
  remember: (term: string) => void;
  remove: (term?: string) => void;
};

export const useSearchHistory = create<HistoryState>((set, get) => {
  function update(entries: SearchEntry[]) {
    saveSearchHistory(entries);
    set({ entries });
  }
  return {
    entries: loadSearchHistory(),
    remember: term => update(rememberSearch(get().entries, term)),
    remove: term => update(term ? get().entries.filter(entry => entry.term !== term) : []),
  };
});

const unsubscribe = watchSearchHistory(entries => useSearchHistory.setState({ entries }));
if (import.meta.hot) import.meta.hot.dispose(unsubscribe);
