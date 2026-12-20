import { Link } from '@tanstack/react-router';
import Logo from './Logo';

export default function Brand() {
  return (
    <Link className="logo" to="/" search={{}}>
      <Logo />
      <span>
      <b>سوپرمارکت آرمین</b>
      <small>همه‌چیز برای یک خرید خوب</small>
      </span>
      <span className="sr-only">بازگشت به صفحه اصلی</span>
    </Link>
  );
}