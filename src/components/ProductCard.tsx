import { FavoriteButton } from './Favorites';
import { memo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import ProductPurchase from './ProductPurchase';
import { useCartStore } from '../hooks/useCartStore';
import type { ProductItem } from '../types';

type ProductCardProps = {
  item: ProductItem;
  catalog: boolean;
  reason?: string;
  onForget?: (id: number) => void;
};

function ProductCard({ item, catalog, onForget, reason }: ProductCardProps) {
  const [actions, setActions] = useState(false);
  const Heading = catalog ? 'h2' : 'h3';
  const { product, price, oldPrice, percent, soldOut, art } = item;
  const add = useCartStore((state) => state.add);
  return (
    <li className={soldOut ? 'card card--out' : 'card'}>
      <article className="card__body" data-actions={actions} onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setActions(false);
      }}>
        <FavoriteButton product={product} />
        <Link to="/product/$productId" params={{ productId: String(product.id) }} search={{}}>
          <div className="pic">
            {art ? <img src={`./assets/images/products/small/${art}.webp`} alt="" width={600} height={600} loading="lazy" decoding="async" /> :
              <span className="pic__empty"><svg className="icon" aria-hidden="true"><use href="#i-bag" /></svg></span>}
          </div>
          <Heading className="product-title">{product.name}{product.unit && `، ${product.unit}`}</Heading>
        </Link>
        {reason && <p className="pick-reason">{reason}</p>}
        <div className="buy">
          <button type="button" className="price" aria-expanded={actions} onClick={event => { event.currentTarget.focus({ preventScroll: true }); setActions(!actions); }}>
            <span className="sr-only">گزینه‌های خرید و علاقه‌مندی، {product.name}</span>
            {soldOut && <span className="unavailable">فعلاً ناموجود</span>}
            {!soldOut && percent > 0 && <span className="badge">{percent.toLocaleString('fa-IR')}٪</span>}
            {!soldOut && percent > 0 && <del><span className="sr-only">قیمت قبلی: </span>{oldPrice.toLocaleString('fa-IR')}</del>}
            {!soldOut && <strong>{price.toLocaleString('fa-IR')} <small>تومان</small></strong>}
          </button>
          {!soldOut && <div className="buy__control" data-id={product.id}>
            <ProductPurchase item={item}>
              <button className="add" type="button" onClick={() => add(product.id)} aria-label={`افزودن ${product.name} به سبد خرید`}>
                <svg className="icon" aria-hidden="true"><use href="#i-plus" /></svg>افزودن
              </button>
            </ProductPurchase>
          </div>}
        </div>
        {onForget && <button className="forget-product" type="button"
          aria-label={`حذف از تاریخچه، ${product.name}`} onClick={() => onForget(product.id)}>
          حذف از تاریخچه
        </button>}
      </article>
    </li>
  );
}

export default memo(ProductCard);