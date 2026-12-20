import { Link } from '@tanstack/react-router';
import { useFavorites } from '../hooks/useFavorites';
import { useCatalog } from '../hooks/useCatalog';
import type { Product } from '../types';
import './Favorites.css';

export function Heart() {
  return (
    <svg className="icon heart" aria-hidden="true" viewBox="0 0 24 24">
      <path d="M12 21C9 18.5 2 13.8 2 8.2A5.2 5.2 0 0 1 12 6a5.2 5.2 0 0 1 10 2.2C22 13.8 15 18.5 12 21Z" />
    </svg>
  );
}

export function FavoriteButton({ product }: { product: Product }) {
  const saved = useFavorites(state => state.ids.includes(product.id));
  const toggle = useFavorites(state => state.toggle);
  return (
    <button type="button" className="favorite-toggle" aria-pressed={saved}
      aria-label={`علاقه‌مندی‌ها، ${product.name}`}
      title={saved ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
      onClick={() => toggle(product.id)}>
      <Heart />
    </button>
  );
}

export function FavoritesLink({ mobile = false }: { mobile?: boolean }) {
  const state = useCatalog();
  const ids = useFavorites(s => s.ids);
  const count = state.status === 'success' || state.status === 'empty'
    ? ids.filter(id => state.data.items.has(id)).length : ids.length;
  return (
    <Link className="favorites-link" to="/favorites" search={{}} aria-label={count ? `علاقه‌مندی‌ها، ${count.toLocaleString('fa-IR')} کالا` : 'علاقه‌مندی‌ها'} title="علاقه‌مندی‌ها">
      <Heart />
      <span className={mobile ? '' : 'favorites-caption'}>علاقه‌مندی‌ها</span>
      {count > 0 && <b>{count.toLocaleString('fa-IR')}</b>}
    </Link>
  );
}
