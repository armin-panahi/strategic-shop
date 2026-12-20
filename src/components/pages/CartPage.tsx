import Recommendations from '../Recommendations';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useCatalog } from '../../hooks/useCatalog';
import { useCartStore } from '../../hooks/useCartStore';
import { cartView } from '../../features/cart/cart';
import { deliveryTotals } from '../../features/cart/cart-totals';
import type { CartView, ShopData } from '../../types';
import LoadStatus from '../LoadStatus';
import QuantityControl from '../QuantityControl';
import CheckoutPage from './CheckoutPage';
import './CartPage.css';

const money = (value: number) => value.toLocaleString('fa-IR') + ' تومان';

function Summary({ view, shop, checkout }: { view: CartView; shop: ShopData; checkout: boolean }) {
  const { shipping, remaining, payable } = deliveryTotals(view.total, shop.deliveryFee, shop.freeDeliveryOver);
  return (
    <aside className="basket-box receipt">
      <h2>خلاصه سفارش</h2>
      <dl aria-live="polite">
        <div><dt>قیمت کالاها ({view.count.toLocaleString('fa-IR')})</dt><dd>{money(view.oldTotal)}</dd></div>
        {view.oldTotal > view.total && <div className="saving"><dt>تخفیف شما</dt><dd>{money(view.oldTotal - view.total)}</dd></div>}
        <div><dt>هزینه ارسال</dt><dd>{shipping ? money(shipping) : 'رایگان'}</dd></div>
        <div className="grand"><dt>مبلغ نهایی</dt><dd>{money(payable)}</dd></div>
      </dl>
      <div className="freight">
        <svg className="icon" aria-hidden="true"><use href="#i-truck" /></svg>
        {remaining ? <span>با {money(remaining)} خرید بیشتر، ارسال رایگان می‌شود.</span> : 'ارسال این سفارش رایگان است.'}
        {shop.freeDeliveryOver > 0 && shop.deliveryFee > 0 &&
          <progress aria-label="پیشرفت تا ارسال رایگان" max={shop.freeDeliveryOver} value={Math.min(view.total, shop.freeDeliveryOver)} />}
      </div>
      {checkout ? <button className="btn btn--green" type="submit" form="delivery-form">بررسی سفارش</button> :
        <Link className="btn btn--green" to="/checkout" search={{}}>ادامه و تکمیل اطلاعات ←</Link>}
    </aside>
  );
}

export function CartPage({ checkout = false }: { checkout?: boolean }) {
  const state = useCatalog();
  const lines = useCartStore(s => s.lines);
  const clear = useCartStore(s => s.clear);
  const [confirm, setConfirm] = useState(false);
  if (state.status === 'loading' || state.status === 'error') {
    return <LoadStatus state={state} onRetry={state.retry}>{null}</LoadStatus>;
  }
  const view = cartView(lines, state.data.items, true);
  if (!view.rows.length) return (
    <section className="basket-box basket-empty">
      <svg className="icon" aria-hidden="true"><use href="#i-cart" /></svg>
      <h1>سبد خرید شما خالی است</h1>
      <Link className="btn btn--green" to="/" search={{}}>شروع خرید</Link>
    </section>
  );
  return (
    <div className="basket">
      <div className="basket-head">
        <h1>{checkout ? 'تسویه حساب' : 'سبد خرید'}</h1>
        {checkout ? <Link to="/cart" search={{}}>ویرایش سبد خرید</Link> : <Link to="/" search={{}}>ادامه خرید</Link>}
      </div>
      <div className="basket-layout">
        <div className="basket-content">
          {checkout && <CheckoutPage />}
          <section className="basket-box">
            <div className="basket-head">
              <h2>کالاهای سفارش ({view.count.toLocaleString('fa-IR')})</h2>
              {!checkout && !confirm && <button type="button" onClick={() => setConfirm(true)}>حذف همه</button>}
            </div>
            {confirm && <div className="basket-confirm">
              همه کالاها حذف شوند؟
              <button type="button" onClick={() => setConfirm(false)}>انصراف</button>
              <button type="button" onClick={() => { setConfirm(false); clear(); }}>بله، حذف کن</button>
            </div>}
            <ul>{view.rows.map(row => (
              <li className="basket-row" key={row.product.id}>
                {row.art ? <img src={`./assets/images/products/small/${row.art}.webp`} alt="" /> : <span>{row.product.emoji}</span>}
                <div>
                  <Link to="/product/$productId" params={{ productId: String(row.product.id) }} search={{}}>{row.product.name}</Link>
                  <p>{row.product.unit} · {money(row.price)}</p>
                </div>
                {checkout ? <span>{row.quantity.toLocaleString('fa-IR')} عدد</span> : <QuantityControl item={row} />}
                <div className="row-total">
                  {row.oldSubtotal > row.subtotal && <del>{money(row.oldSubtotal)}</del>}
                  <strong>{money(row.subtotal)}</strong>
                </div>
              </li>
            ))}</ul>
          </section>
        </div>
        <Summary view={view} shop={state.data.shop} checkout={checkout} />
      </div>
      {!checkout && <Recommendations model={state.data} placement="cart" />}
    </div>
  );
}

export default function CheckoutRoute() {
  return <CartPage checkout />;
}
