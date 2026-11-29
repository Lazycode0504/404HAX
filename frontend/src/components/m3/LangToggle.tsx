import React from 'react';
import { Lang } from '../../hooks/useI18n';

interface LangToggleProps {
  lang: Lang;
  onChange: (l: Lang) => void;
}

/** Compact language selector that fits in a 360px header without overflow. */
export const LangToggle: React.FC<LangToggleProps> = ({ lang, onChange }) => {
  const toggle = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value as Lang;
    onChange(val);
  };

  return (
    <select
      value={lang}
      onChange={toggle}
      aria-label="Select language"
      style={{
        background: 'transparent',
        border: '1px solid #9dff7a',
        color: '#1a1a16',
        padding: '0.2rem 0.4rem',
        fontSize: '0.9rem',
        fontFamily: 'inherit',
      }}
    >
      <option value="en">EN</option>
      <option value="hi">HI</option>
      <option value="es">ES</option>
    </select>
  );
};
