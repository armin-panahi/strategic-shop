import { useRef, useState } from 'react';
import { configuredCarousels, shelfElementId } from '../catalog/home-shelves';
import StoreLink from './StoreLink';
import type { ShopModel } from '../types';
import { heroTag } from '../features/products/hero-tag';
import { bannerArt, stripEmoji } from './shop-content';

export default function Hero({ model }: { model: ShopModel }) {
  const track = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);
  const { hero, side } = model.home;
  const offers = configuredCarousels(model).find(section => section.source === 'offers');
  const tag = heroTag(model.offerItems);
  const [art, width, height] = bannerArt(side.title + ' ' + side.text);
  return (
    <section className="hero" aria-label="پیشنهاد اصلی">
      <div className="hero-track" ref={track} onScroll={event => {
        const { scrollLeft, clientWidth } = event.currentTarget;
        setSlide(Math.abs(scrollLeft) > clientWidth / 2 ? 1 : 0);
      }}>
        <div className="hero__feature">
          <div className="hero__copy">
            <h1 className="hero__title">
              <span className="hero__brand">تازه‌های آرمین</span>
              <span className="hero__headline">{stripEmoji(hero.title)}</span>
            </h1>
            <p className="hero__lead">{stripEmoji(hero.text)}</p>
            <div className="hero__actions">
              {hero.cta && <StoreLink className="btn" href={hero.cta.href}>{stripEmoji(hero.cta.label)}</StoreLink>}
              {offers && <StoreLink className="btn btn--outline" href={`#${shelfElementId(offers.id)}`}>{offers.title}</StoreLink>}
            </div>
          </div>
          <div className="hero__stage">
            {tag && <StoreLink className="hero__tag" href={offers ? `#${shelfElementId(offers.id)}` : '#categories'}>
              <span className="hero__tag-name">{tag.product.name}، {tag.product.unit}</span>
              <span className="hero__tag-row">
                <del><span className="sr-only">قیمت قبلی: </span>{tag.oldPrice.toLocaleString('fa-IR')}</del>
                <strong>{tag.price.toLocaleString('fa-IR')} تومان</strong>
                <span className="hero__tag-off">{tag.percent.toLocaleString('fa-IR')}٪<span className="sr-only"> تخفیف</span></span>
              </span>
            </StoreLink>}
          </div>
        </div>
        <div className="hero__promo" data-art={art}>
          <div className="hero__promo-copy">
            <h2 className="hero__promo-title">{stripEmoji(side.title)}</h2>
            <p className="hero__promo-note">{stripEmoji(side.text)}</p>
            {side.cta && <StoreLink className="btn btn--green" href={side.cta.href}>{stripEmoji(side.cta.label)}</StoreLink>}
          </div>
          {art !== 'dairy' && <img className="hero__promo-art" fetchPriority="high" src={`./assets/images/hero/small/${art}.webp`} alt="" width={width} height={height} decoding="async" />}
        </div>
      </div>
      <div className="hero-dots">
        {[hero.title, side.title].map((label, index) => (
          <button type="button" key={index} aria-label={stripEmoji(label)} aria-pressed={slide === index}
            onClick={() => track.current?.scrollTo({ left: -index * track.current.clientWidth })} />
        ))}
      </div>
    </section>
  );
}