import type { ProductItem } from '../types';

export const sortLabels = {
  default: 'پیش‌فرض',
  price: 'ارزان‌ترین',
  expensive: 'گران‌ترین',
  discount: 'بیشترین تخفیف',
};

export type PriceSort = keyof typeof sortLabels;

export function parseSort(value: unknown): PriceSort {
  return value === 'price' || value === 'expensive' || value === 'discount' ? value : 'default';
}

export function sortProducts(items: readonly ProductItem[], sort: PriceSort): readonly ProductItem[] {
  return [...items].sort((a, b) => {
    if (a.soldOut !== b.soldOut) return a.soldOut ? 1 : -1;
    if (sort === 'price') return a.price - b.price;
    if (sort === 'expensive') return b.price - a.price;
    if (sort === 'discount') return b.percent - a.percent;
    return 0;
  });
}

export type Filters = {
  available?: boolean;
  sale?: boolean;
  minPrice?: number;
  maxPrice?: number;
  discount?: number;
  groups?: number[];
};

export function parseFilters(raw: Record<string, unknown>): Filters {
  const valid = (value: unknown): value is number =>
    typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
  const min = valid(raw.minPrice) ? raw.minPrice : 0;
  const groups = Array.isArray(raw.groups) ? [...new Set(raw.groups.filter(valid).filter(id => id > 0))] : [];
  return {
    ...(raw.available === true ? { available: true } : {}),
    ...(raw.sale === true ? { sale: true } : {}),
    ...(min ? { minPrice: min } : {}),
    ...(valid(raw.maxPrice) && raw.maxPrice >= min ? { maxPrice: raw.maxPrice } : {}),
    ...(valid(raw.discount) && raw.discount > 0 && raw.discount <= 100 ? { discount: raw.discount } : {}),
    ...(groups.length ? { groups } : {}),
  };
}

export function showsCatalog(search: Filters & { all?: boolean; sort?: PriceSort }) {
  return Boolean(search.all || (search.sort && search.sort !== 'default') ||
    search.available || search.sale || search.discount || search.groups?.length ||
    search.minPrice || search.maxPrice !== undefined);
}

export function catalogResults(
  items: readonly ProductItem[],
  { available, sale, minPrice, maxPrice, discount, groups, sort = 'default' }: Filters & { sort?: PriceSort },
) {
  return sortProducts(items.filter(item =>
    (!available || !item.soldOut) && (!sale || item.percent > 0) &&
    item.price >= (minPrice ?? 0) && item.price <= (maxPrice ?? Infinity) &&
    item.percent >= (discount ?? 0) && (!groups?.length || groups.includes(item.product.categoryId))
  ), sort);
}
