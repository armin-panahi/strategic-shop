import { useThemeStore } from '../hooks/useThemeStore';

export default function ThemeToggle() {
  const theme = useThemeStore((s) => s.theme);
  const toggle = useThemeStore((s) => s.toggle);
  const dark = theme === 'dark';
  const label = dark ? 'حالت روشن' : 'حالت تیره';
  return (
    <button className="theme-toggle" type="button" aria-label={label} onClick={toggle}>
      <svg className="icon" aria-hidden="true" focusable="false"><use href={dark ? '#i-sun' : '#i-moon'} /></svg>
      <span className="theme-toggle__label">{label}</span>
    </button>
  );
}