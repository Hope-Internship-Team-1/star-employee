import { expect, test } from 'vitest';
import { dictionaries } from '../i18n';
import type { LegalDoc } from '../i18n/dictionary';

const LOCALES = ['en', 'id'] as const;
const DOCS = ['about', 'terms', 'privacy', 'help'] as const;

test('every legal document has a title, intro and sections in both languages', () => {
  LOCALES.forEach((locale) => {
    DOCS.forEach((key) => {
      const doc: LegalDoc = dictionaries[locale].legal[key];
      expect(doc.title.trim()).not.toBe('');
      expect(doc.intro.trim()).not.toBe('');
      expect(doc.sections.length).toBeGreaterThan(0);

      doc.sections.forEach((section) => {
        expect(section.id.trim()).not.toBe('');
        expect(section.heading.trim()).not.toBe('');
        expect(section.paragraphs.length).toBeGreaterThan(0);
        section.paragraphs.forEach((paragraph) => {
          expect(paragraph.trim()).not.toBe('');
        });
      });
    });
  });
});

test('section ids are unique within a document and match across locales', () => {
  const idsFor = (locale: (typeof LOCALES)[number], key: (typeof DOCS)[number]) =>
    dictionaries[locale].legal[key].sections.map((section) => section.id);

  DOCS.forEach((key) => {
    const english = idsFor('en', key);
    expect(new Set(english).size).toBe(english.length);
    expect(idsFor('id', key)).toEqual(english);
  });
});

test('the FAQ carries eight answered questions in both languages', () => {
  LOCALES.forEach((locale) => {
    const { items } = dictionaries[locale].legal.faq;
    expect(items).toHaveLength(8);
    items.forEach((item) => {
      expect(item.q.trim()).not.toBe('');
      expect(item.a.trim()).not.toBe('');
    });
  });
});

test('partner page copy and shared links exist in both languages', () => {
  LOCALES.forEach((locale) => {
    const legal = dictionaries[locale].legal;
    expect(legal.partners.title.trim()).not.toBe('');
    expect(legal.partners.intro.trim()).not.toBe('');
    expect(legal.partners.empty.trim()).not.toBe('');
    expect(legal.partners.error.trim()).not.toBe('');
    expect(legal.readFaq.trim()).not.toBe('');
    expect(legal.contactHelp.trim()).not.toBe('');
  });
});
