import { create } from 'zustand';
import { loadFavorites, saveFavorites, watchFavorites } from '../storage/favorites';

type Favorites = {
  ids: number[];
  temporary: boolean;
  toggle: (id: number) => void;
};

export const useFavorites = create<Favorites>((set) => ({
  ids: loadFavorites(),
  temporary: false,
  toggle: id => set(state => {
    const ids = state.ids.includes(id) ? state.ids.filter(value => value !== id) : [id, ...state.ids];
    return { ids, temporary: !saveFavorites(ids) };
  }),
}));

const unsubscribe = watchFavorites(ids => useFavorites.setState({ ids, temporary: false }));
if (import.meta.hot) import.meta.hot.dispose(unsubscribe);
