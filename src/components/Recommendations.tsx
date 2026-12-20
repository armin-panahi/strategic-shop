import { useCartStore } from '../hooks/useCartStore';
import { useFavorites } from '../hooks/useFavorites';
import { useRecent } from '../hooks/useRecent';
import { recommendations } from '../features/products/recommendations';
import type { ProductItem, ShopModel } from '../types';
import CategoryLink from './CategoryLink';
import ProductCard from './ProductCard';

type Props = { model: ShopModel } & (
  { placement: 'home' } | { placement: 'cart' } | { placement: 'product'; current: ProductItem }
);

export default function Recommendations(props: Props) {
  const { placement, model } = props;
  const favorites = useFavorites(state => state.ids);
  const recent = useRecent(state => state.ids);
  const cart = useCartStore(state => state.lines);
  const picks = recommendations({
    ...props, items: model.items, favorites, recent, cart: cart.map(line => line.productId),
  });
  if (!picks.length) return null;
  const category = placement === 'product' ? model.categoryById.get(props.current.product.categoryId) : undefined;
  const title = placement === 'home' ? 'پیشنهاد برای شما' : placement === 'cart' ? 'کنار خریدتان' :
    props.current.soldOut ? 'گزینه‌های موجود در همین دسته' : 'کالاهای مشابه';
  return (
    <section className="recommendations" data-placement={placement} aria-labelledby="recommendations-title">
      <div className="sec-head">
        <h2 id="recommendations-title">{title}</h2>
        {category && <CategoryLink category={category} active={false}>مشاهده همه ←</CategoryLink>}
      </div>
      <ul className="grid">
        {picks.map(({ item, reason }) =>
          <ProductCard key={item.product.id} item={item} catalog={false} reason={reason} />)}
      </ul>
    </section>
  );
}
