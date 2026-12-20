import StoreLink from './StoreLink';
import type { Promo } from '../types';
import { bannerArt, stripEmoji } from './shop-content';

export default function Promos({ promos }: { promos: readonly Promo[] }) {
  if (!promos.length) return null;
  return (
    <section className="banners" aria-label="پیشنهادهای تبلیغاتی">
      {promos.map(promo => {
        const [art, width, height] = bannerArt(promo.text);
        return <StoreLink list className="banner" key={promo.href + promo.text} href={promo.href}>
          <span>{stripEmoji(promo.text)}<small>مشاهده محصولات
            <svg className="icon icon--mirror" aria-hidden="true" focusable="false"><use href="#i-chevron-right" /></svg>
          </small></span>
          <img src={`./assets/images/hero/small/${art}.webp`} alt="" width={width} height={height} loading="lazy" decoding="async" />
        </StoreLink>;
      })}
    </section>
  );
}
