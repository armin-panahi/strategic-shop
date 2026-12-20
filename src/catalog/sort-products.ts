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

export function catalogResults(
  items: readonly ProductItem[],
  { available, sale, sort = 'default' }: { available?: boolean; sale?: boolean; sort?: PriceSort },
) {
  return sortProducts(items.filter(item =>
    (!available || !item.soldOut) && (!sale || item.percent > 0)
  ), sort);
}
