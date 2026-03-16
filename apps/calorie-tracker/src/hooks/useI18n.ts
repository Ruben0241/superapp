import { useCallback } from 'react';
import type { Language } from '../types';
import { t as tLib, getTranslations } from '../lib/i18n';
import type { TranslationKeys } from '../lib/i18n';
import { getUserProfile, saveUserProfile } from '../lib/storage';
import { useState } from 'react';

export function useI18n() {
  const [language, setLanguageState] = useState<Language>(() => {
    return getUserProfile().language;
  });

  const t = useCallback((key: TranslationKeys): string => {
    return tLib(key, language);
  }, [language]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    const profile = getUserProfile();
    saveUserProfile({ ...profile, language: lang });
  }, []);

  const translations = getTranslations(language);

  return {
    t,
    language,
    setLanguage,
    translations,
  };
}
