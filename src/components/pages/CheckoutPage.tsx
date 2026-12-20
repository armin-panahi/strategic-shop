import { useDelivery } from '../../hooks/useDelivery';
import { useRef, useState, type FormEvent } from 'react';

const fields = [
  { id: 'name', label: 'نام', autoComplete: 'name' },
  { id: 'mobile', label: 'شماره موبایل', autoComplete: 'tel-national' },
  { id: 'address', label: 'آدرس', autoComplete: 'street-address' },
] as const;

function mobileDigits(value: string) {
  return value.trim().replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 1632));
}

export default function CheckoutPage() {
  const { address, setAddress } = useDelivery();
  const [contact, setContact] = useState({ name: '', mobile: '' });
  const values = { ...contact, address };
  const [submitted, setSubmitted] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const [review, setReview] = useState(false);
  const errors = {
    name: values.name.trim() ? '' : 'نام خود را وارد کنید.',
    mobile: /^09[0-9]{9}$/.test(mobileDigits(values.mobile)) ? '' : 'شماره موبایل ۱۱ رقمی را با ۰۹ وارد کنید.',
    address: values.address.trim() ? '' : 'آدرس تحویل را وارد کنید.',
  };

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const invalid = fields.find(({ id }) => errors[id]);
    if (invalid) {
      const input = form.current?.elements.namedItem(invalid.id);
      if (input instanceof HTMLElement) input.focus();
      return;
    }
    setReview(true);
    requestAnimationFrame(() => document.getElementById("review")?.focus());
  }

  return (
    <section className="basket-box delivery-fields">
      <h2>اطلاعات گیرنده</h2>
      {review && !errors.address ? <div id="review" tabIndex={-1}>
        <p>{values.name} · <bdi>{values.mobile}</bdi></p>
        <p>{address}</p>
        <p role="status">این پیش‌نمایش سفارش است. ثبت آنلاین و پرداخت هنوز فعال نیست.</p>
        <button className="btn btn--outline" type="button" onClick={() => setReview(false)}>ویرایش اطلاعات</button>
        <button className="btn btn--green" type="button" onClick={() => window.print()}>چاپ پیش‌نمایش</button>
      </div> : <form id="delivery-form" ref={form} onSubmit={submit} noValidate>
        {fields.map(({ id, label, autoComplete }) => (
          <div className="checkout-field" key={id}>
            <label htmlFor={id}>{label}</label>
            {id === 'address' ? <textarea id={id} rows={3} autoComplete={autoComplete} value={address}
              required aria-invalid={submitted && Boolean(errors.address)}
              aria-describedby={submitted && errors.address ? 'address-error' : undefined}
              onChange={event => setAddress(event.target.value)} /> : <input id={id} name={id} type={id === 'mobile' ? 'tel' : 'text'} autoComplete={autoComplete}
              required value={values[id]} aria-invalid={submitted && Boolean(errors[id])}
              aria-describedby={submitted && errors[id] ? id + '-error' : undefined}
              onChange={(event) => setContact({ ...contact, [id]: event.currentTarget.value })} />}
            {submitted && errors[id] && <span id={id + '-error'} role="alert">{errors[id]}</span>}
          </div>
        ))}
        <p>در مرحله بعد می‌توانید پیش‌نمایش سفارش را بررسی و چاپ کنید. ثبت آنلاین فعال نیست.</p>
      </form>}
    </section>
  );
}
