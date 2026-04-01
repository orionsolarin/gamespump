'use client';

import { useEffect } from 'react';
import { detectLocale } from '@/lib/i18n';

/**
 * Sets the `lang` and `dir` attributes on the <html> element based on hostname.
 * Rendered client-side so it doesn't break SSG for game landing pages.
 */
export function HtmlDirSetter() {
  useEffect(() => {
    const locale = detectLocale(window.location.hostname);
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'he' ? 'rtl' : 'ltr';
  }, []);

  return null;
}
