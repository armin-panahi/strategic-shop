import { showsCatalog } from '../catalog/sort-products';
import { useLocation, useNavigate, useParams, useSearch } from '@tanstack/react-router';
import type { ShopModel } from '../types';

export function useShopNavigation(model: ShopModel) {
  const params = useSearch({ strict: false });
  const { q = '', category } = params;
  const all = showsCatalog(params);
  const { carouselId, productId } = useParams({ strict: false });
  const pathname = useLocation({ select: (location) => location.pathname });
  const navigate = useNavigate();
  const section = model.carousels.find((entry) => entry.id === carouselId);
  const selectedCategory = category && pathname === '/' ? model.categoryBySlug.get(category) : undefined;
  function title() {
    if (pathname === '/recent') return 'بازدیدهای اخیر';
    if (pathname === '/favorites') return 'علاقه‌مندی‌ها';
    if (pathname === '/cart') return 'سبد خرید';
    if (pathname === '/checkout') return 'تسویه حساب';
    if (productId) return model.items.get(Number(productId))?.product.name ?? 'محصول';
    if (q) return 'جستجوی «' + q + '»';
    if (carouselId) return section?.title ?? 'فهرست محصولات';
    if (pathname === '/') return selectedCategory?.name ?? (all ? 'همه کالاها' : undefined);
    return 'صفحه پیدا نشد';
  }
  function search(text: string) {
    const updatedQuery = text.trim() ? { q: text } : {};
    if (pathname !== '/' && !pathname.startsWith('/plp/')) {
      void navigate({ to: '/', search: updatedQuery });
      return;
    }
    void navigate({
      to: '.',
      search: previous => {
        const { q: _previousQuery, ...filters } = previous;
        return { ...filters, ...updatedQuery };
      },
      replace: Boolean(q),
      resetScroll: false,
    });
  }
  return {
    pageTitle: title(),
    query: q, search, onHome: pathname === '/' && !q && !all && !selectedCategory,
    categoryId: section?.source === 'offers' ? 0 : section?.categoryId ?? selectedCategory?.id ?? null,
  };
}
