import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import type { ShopData } from '../types';
import StoreLink from './StoreLink';
import { stripEmoji } from './shop-content';
import CategoryLink, { type CategoryListProps } from './CategoryLink';
import FooterAbout from './FooterAbout';
export default function Footer({ categories, categoryId, shop }: CategoryListProps & { shop: ShopData }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  function heading(id: string, title: string) {
    const open = expanded === id;
    return (
      <h2 className="foot-heading">
        <span>{title}</span>
        <button type="button" aria-expanded={open} aria-controls={id}
          onClick={() => setExpanded(open ? null : id)}>
          {title}
          <svg className="icon" aria-hidden="true"><use href="#i-chevron-right" /></svg>
        </button>
      </h2>
    );
  }

  return (
    <footer className="site-footer" id="contact">
      <div className="wrap">
        <div className="foot-grid">
          <FooterAbout about={stripEmoji(shop.about)} />
          <nav aria-label="دسته‌ها در پاورقی">
            {heading('foot-cats', 'دسته‌ها')}
            <ul id="foot-cats">
              {categories.map(category => (
                <li key={category.id}>
                  <CategoryLink active={category.id === categoryId} category={category}>
                    {category.name}
                  </CategoryLink>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            {heading('foot-help', 'راهنما')}
            <ul id="foot-help">
              <li><Link to="/recent" search={{}}>بازدیدهای اخیر</Link></li>
              {shop.help.map(item => <li key={item.label}>
                {item.href && item.href !== '#' ? <StoreLink href={item.href}>{stripEmoji(item.label)}</StoreLink> : stripEmoji(item.label)}
              </li>)}
            </ul>
          </div>
          <div>
            {heading('foot-hours', 'ساعت کاری')}
            <ul id="foot-hours">
              {shop.schedule.map(row => <li key={row.days}>{row.days}: {row.time}</li>)}
            </ul>
          </div>
        </div>
        <div className="foot-bar">
          <p id="foot-copy">© ۱۴۰۵ تمامی حقوق برای سوپرمارکت آرمین محفوظ است.</p>
          <Link to="." hash="top" search={true}>
            <svg className="icon" aria-hidden="true" focusable="false"><use href="#i-arrow-up" /></svg>
            {" بازگشت به بالا"}
          </Link>
        </div>
      </div>
    </footer>
  );
}