import { frequentSearches } from '../features/products/search-history';
import { useSearchHistory } from '../hooks/useSearchHistory';

type Props = { suggestions: string[]; choose: (term: string) => void; focus: () => void };

export default function SearchHistory({ suggestions, choose, focus }: Props) {
  const { entries, remove } = useSearchHistory();
  const frequent = frequentSearches(entries);
  const shortcuts = frequent.length ? frequent : suggestions;
  function forget(term?: string) {
    focus();
    remove(term);
  }
  return (
    <div className="search-history">
      {shortcuts.length > 0 && <>
        <h2>{frequent.length ? 'پرجست‌وجوهای شما' : 'پیشنهادهای فروشگاه'}</h2>
        <div className="search-chips">
          {shortcuts.map(term => <button key={term} type="button" data-term onClick={() => choose(term)}>{term}</button>)}
        </div>
      </>}
      <div className="history-heading">
        <h2>جست‌وجوهای اخیر</h2>
        {entries.length > 0 && <button type="button" onClick={() => forget()}>پاک کردن همه</button>}
      </div>
      {entries.length ? <ul>
        {entries.map(({ term }) => <li key={term}>
          <button type="button" data-term onClick={() => choose(term)}>
            <svg className="icon" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
            <bdi>{term}</bdi>
          </button>
          <button type="button" aria-label={`حذف «${term}» از تاریخچه`} onClick={() => forget(term)}>×</button>
        </li>)}
      </ul> : <p>هنوز جست‌وجویی ذخیره نشده است.</p>}
    </div>
  );
}
