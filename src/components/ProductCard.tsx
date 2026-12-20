import { FavoriteButton } from './Favorites';
import { memo } from 'react';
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
  const Heading = catalog ? 'h2' : 'h3';
  const { product, price, oldPrice, percent, soldOut, art } = item;
  const add = useCartStore((state) => state.add);
  return (
    <li className={soldOut ? 'card card--out' : 'card'}>
      <article className="card__body">
        <FavoriteButton product={product} />
        <Link to="/product/$productId" params={{ productId: String(product.id) }} search={{}}>
          <div className="pic">
            {art ? <img src={`./assets/images/products/small/${art}.webp`} alt="" width={600} height={600} loading="lazy" decoding="async" /> :
              <span className="pic__empty"><svg className="icon" aria-hidden="true"><use href="#i-bag" /></svg></span>}
            {!soldOut && percent > 0 &&
              <span className="badge">{percent.toLocaleString('fa-IR')}٪<span className="sr-only"> تخفیف</span></span>}
          </div>
          <Heading className="product-title">{product.name}</Heading>
        </Link>
        <p className="unit">{product.unit}</p>
        {reason && <p className="pick-reason">{reason}</p>}
        <div className="buy">
          <p className="price">
            {percent > 0 && <del><span className="sr-only">قیمت قبلی: </span>{oldPrice.toLocaleString('fa-IR')}</del>}
            <strong>{price.toLocaleString('fa-IR')} <small>تومان</small></strong>
          </p>
          <div className="buy__control" data-id={product.id}>
            {soldOut ? <span className="unavailable">فعلاً ناموجود</span> : <ProductPurchase item={item}>
              <button className="add" type="button" onClick={() => add(product.id)} aria-label={`افزودن ${product.name} به سبد خرید`}>
                <svg className="icon" aria-hidden="true"><use href="#i-plus" /></svg>افزودن
              </button>
            </ProductPurchase>}
          </div>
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