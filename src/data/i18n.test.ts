import { describe, expect, it } from 'vitest';
import { MESSAGES, type Language } from './i18n';

const LANGUAGES: Language[] = ['en'];

describe('i18n dictionary', () => {
  it('has a complete English dictionary', () => {
    expect(Object.keys(MESSAGES.en).length).toBeGreaterThan(100);
    for (const [key, value] of Object.entries(MESSAGES.en)) {
      expect(value.trim().length, key).toBeGreaterThan(0);
    }
  });

  it('covers the only supported language', () => {
    for (const language of LANGUAGES) {
      expect(Object.keys(MESSAGES[language]).length).toBeGreaterThan(100);
    }
  });
});