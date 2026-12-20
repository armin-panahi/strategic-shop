import { create } from 'zustand';
import { recordVisit } from '../features/products/recent';
import { loadRecent, saveRecent, watchRecent } from '../storage/recent';
import type { ShopModel } from '../types';

type RecentState = {
  ids: number[];
  temporary: boolean;
  visit: (id: number) => void;
  remove: (id: number) => void;
  clear: () => void;
};

export const useRecent = create<RecentState>((set, get) => {
  function update(ids: number[]) {
    set({ ids, temporary: !saveRecent(ids) });
  }
  return {
    ids: loadRecent(),
    temporary: false,
    visit: id => {
      if (get().ids[0] !== id) update(recordVisit(get().ids, id));
    },
    remove: id => update(get().ids.filter(value => value !== id)),
    clear: () => update([]),
  };
});

export function useRecentItems(model: ShopModel) {
  const ids = useRecent(state => state.ids);
  return ids.flatMap(id => model.items.get(id) ?? []);
}

const unsubscribe = watchRecent(ids => useRecent.setState({ ids, temporary: false }));
if (import.meta.hot) import.meta.hot.dispose(unsubscribe);
