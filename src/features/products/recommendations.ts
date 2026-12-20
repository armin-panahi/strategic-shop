import type { ProductItem } from '../../types';
import { searchKey } from './search-key';

type Context = {
  items: ReadonlyMap<number, ProductItem>;
  favorites: readonly number[];
  recent: readonly number[];
  cart: readonly number[];
  current?: ProductItem;
  placement: 'home' | 'cart' | 'product';
};

const pairings = [
  ['شیر', 'بیسکویت کیک قهوه موز شکلات'],
  ['نان', 'پنیر کره عسل تخم'],
  ['چای قهوه', 'بیسکویت کلوچه کیک شکلات گز'],
  ['گوجه', 'خیار تخم'],
  ['برنج', 'زعفران مرغ ماهی میگو عدس'],
  ['ماکارونی', 'گوشت گوجه'],
  ['مرغ گوشت ماهی میگو', 'روغن'],
  ['چیپس پاپ', 'آب'],
] as const;

const pairs = pairings.map(([first, second]) => [new Set(first.split(' ')), new Set(second.split(' '))] as const);

const tokensByItem = new WeakMap<ProductItem, string[]>();

function words(item: ProductItem) {
  const cached = tokensByItem.get(item);
  if (cached) return cached;
  const tokens = searchKey(item.product.name).split(' ');
  tokensByItem.set(item, tokens);
  return tokens;
}

function complements(a: ProductItem, b: ProductItem) {
  const x = words(a);
  const y = words(b);
  return pairs.some(([left, right]) =>
    (x.some(w => left.has(w)) && y.some(w => right.has(w))) ||
    (y.some(w => left.has(w)) && x.some(w => right.has(w))));
}

function similarity(a: ProductItem, b: ProductItem) {
  const sameCategory = a.product.categoryId === b.product.categoryId;
  const tokens = words(b);
  const sameName = words(a).some(w => w.length >= 3 && tokens.includes(w));
  if (!sameCategory && !sameName) return 0;
  const sharedTag = a.product.tags.some(tag => b.product.tags.includes(tag));
  const priceGap = Math.abs(a.price - b.price) / Math.max(1, a.price, b.price);
  return (sameCategory ? 5 : 0) + (sameName ? 8 : 0) + (sharedTag ? 2 : 0)
    + (sameCategory ? 2 * (1 - priceGap) : 0);
}

export function recommendations({ items, favorites, recent, cart, current, placement }: Context) {
  const lookup = (ids: readonly number[]) => ids.flatMap(id => items.get(id) ?? []);
  const saved = placement === 'home' ? lookup(favorites) : [];
  const viewed = placement === 'home' ? lookup(recent) : [];
  const basket = placement === 'product' ? [] : lookup(cart);
  const ranked = [];
  const inCart = new Set(cart);
  const likedIds = new Set(favorites);
  const visited = new Set(recent);
  for (const item of items.values()) {
    const { id, categoryId } = item.product;
    if (item.soldOut || item.stock <= 0 || inCart.has(id) || id === current?.product.id) continue;
    if (placement === 'home' && visited.has(id)) continue;
    const partner = basket.find(other => complements(other, item));
    let score = 0;
    let reason = '';
    if (placement === 'product') {
      if (!current || categoryId !== current.product.categoryId) continue;
      score = similarity(current, item);
      reason = score >= 13 ? 'نام و دسته مشابه' : item.price < current.price ? 'گزینه ارزان‌تر' : 'از همین دسته';
    } else if (placement === 'cart') {
      if (!partner) continue;
      score = 10;
      reason = 'کنار ' + partner.product.name;
    } else {
      const liked = saved.reduce((best, other) => Math.max(best, similarity(other, item)), 0);
      const seen = viewed.reduce((best, other, i) => Math.max(best, similarity(other, item) / (1 + i / 5)), 0);
      score = liked + seen + (partner ? 6 : 0);
      if (partner) reason = 'مکمل سبد شما';
      else if (likedIds.has(id)) reason = 'از علاقه‌مندی‌ها';
      else if (liked >= seen && liked > 0) reason = 'مشابه علاقه‌مندی‌ها';
      else if (seen > 0) reason = 'براساس بازدیدها';
      else continue;
    }
    // Discounts break close rankings without overpowering product similarity.
    score += Math.min(item.percent / 20, 1) + (likedIds.has(id) ? 2 : 0);
    ranked.push({ item, score, reason, paired: Boolean(partner) });
  }
  ranked.sort((a, b) => b.score - a.score || a.item.product.id - b.item.product.id);
  if (placement !== 'home') return ranked.slice(0, 4);

  // Reserve room for browsing interests when cart pairings dominate the first page.
  const unpaired = ranked.filter(pick => !pick.paired).length;
  let remainingPairs = Math.max(2, 4 - unpaired);
  const firstFour = ranked.filter(pick => {
    if (!pick.paired) return true;
    if (!remainingPairs) return false;
    remainingPairs--;
    return true;
  }).slice(0, 4);
  const extra = ranked.filter(pick => !firstFour.includes(pick)).slice(0, 2);
  return [...firstFour, ...extra];
}
