'use client';

import { useState, useEffect } from 'react';
import enMessages from '@/messages/en.json';
import heMessages from '@/messages/he.json';

export type Locale = 'en' | 'he';

const messages: Record<Locale, Record<string, string>> = {
  en: enMessages as Record<string, string>,
  he: heMessages as Record<string, string>,
};

export function detectLocale(hostname: string): Locale {
  return hostname.includes('mamadgames') ? 'he' : 'en';
}

export function useLocale() {
  const [locale, setLocale] = useState<Locale>('en');

  useEffect(() => {
    setLocale(detectLocale(window.location.hostname));
  }, []);

  function t(key: string): string {
    return messages[locale][key] ?? messages.en[key] ?? key;
  }

  const dir = locale === 'he' ? 'rtl' : 'ltr';
  return { locale, t, dir, isRTL: locale === 'he' };
}
