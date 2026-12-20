import { Link } from '@tanstack/react-router';
import Logo from './Logo';

export default function Brand() {
  return (
    <Link className="logo" to="/" search={{}}>
      <Logo />
      <b><span className="sr-only">سوپرمارکت </span>آرمین</b>
      <span className="sr-only">بازگشت به صفحه اصلی</span>
    </Link>
  );
}