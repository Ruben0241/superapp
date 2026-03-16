import type { Language } from '../types';

interface Props {
  currentLang: Language;
  onChange: (lang: Language) => void;
}

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'de', label: 'DE' },
  { code: 'fr', label: 'FR' },
  { code: 'it', label: 'IT' },
];

export function LanguageSwitcher({ currentLang, onChange }: Props) {
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {LANGUAGES.map(({ code, label }) => {
        const isActive = currentLang === code;
        return (
          <button
            key={code}
            onClick={() => onChange(code)}
            style={{
              flex: 1,
              height: 40,
              borderRadius: 100,
              fontSize: 13,
              fontWeight: 600,
              letterSpacing: '0.06em',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              backgroundColor: isActive ? '#059669' : '#FFFFFF',
              color: isActive ? '#FFFFFF' : '#1C1917',
              border: isActive ? '1.5px solid #059669' : '1.5px solid #E7E5E4',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
