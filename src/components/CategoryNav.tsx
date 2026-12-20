import { Link } from '@tanstack/react-router';
import StoreLink from './StoreLink';
import CategoryLink, { type CategoryListProps } from './CategoryLink';
import type { CSSProperties } from 'react';

const artwork = new Map([
  ['fruits', 'produce'], ['dairy', 'dairy'], ['bakery', 'bakery'],
  ['pantry', 'grocery'], ['drinks', 'drinks'], ['protein', 'protein'], ['snacks', 'snacks'],
]);

function categoryColor(color: string): CSSProperties & { '--cat-bg': string } {
  return { '--cat-bg': color };
}

function CategoryArt({ category }: { category: CategoryListProps['categories'][number] }) {
  return (
    <span className="cat__icon-wrap" aria-hidden="true" style={categoryColor(category.color)}>
      {artwork.has(category.slug)
        ? <img src={`./assets/images/categories/${artwork.get(category.slug)}.webp`} alt="" width="96" height="96" decoding="async" />
        : category.emoji}
    </span>
  );
}

export default function CategoryNav({ categories, categoryId, offersId, menu = false }: CategoryListProps & { menu?: boolean; offersId?: string | undefined }) {
  if (menu) {
    return (
      <ul className="mega-panel">
        {categories.map(category => (
          <li key={category.id}>
            <CategoryLink active={category.id === categoryId} category={category}>
              <span className="cat__icon cat__icon--menu" aria-hidden="true">{category.emoji}</span>
              <CategoryArt category={category} />
              {category.name}
            </CategoryLink>
          </li>
        ))}
        <li className="menu-all">
          <Link to="/" search={{ all: true }}>
            <span className="cat__icon-wrap"><svg className="icon" aria-hidden="true"><use href="#i-bag" /></svg></span>
            همه کالاها
          </Link>
        </li>
      </ul>
    );
  }

  return (
    <section id="categories" aria-labelledby="categories-t">
      <div className="sec-head">
        <h2 id="categories-t">دسته‌بندی‌ها</h2>
        <Link className="catalog__count" to="/" search={{ all: true }}>همه کالاها ←</Link>
        {offersId && <StoreLink className="offers-shortcut" href={`#${offersId}`}>پیشنهاد ویژه ←</StoreLink>}
      </div>
      <ul className="cats">
        {categories.map(category => (
          <li key={category.id}>
            <CategoryLink active={category.id === categoryId} category={category} className="cat">
              <CategoryArt category={category} />
              {category.name}
            </CategoryLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
