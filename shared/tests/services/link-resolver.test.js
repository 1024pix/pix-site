import { DOCUMENTS, TAGS } from '../../services/document-fetcher.js';
import { getNewsPageUrl, getSupportPageUrl, linkResolver } from '../../services/link-resolver.js';

describe('getNewsPageUrl', () => {
  const testCases = [
    { lang: 'en', expectedUrl: '/en/news/' },
    { lang: 'fr', expectedUrl: '/fr/actualites/' },
    { lang: 'es', expectedUrl: '/es/actualidad/' },
    { lang: 'it', expectedUrl: '/it/notizie/' },
    { lang: 'de-at', expectedUrl: '/de-at/aktuelles/' },
    { lang: 'fr-fr', expectedUrl: '/actualites/' },
    { lang: 'fr-be', expectedUrl: '/fr-be/actualites/' },
    { lang: 'nl-be', expectedUrl: '/nl-be/nieuws/' },
  ];

  testCases.forEach(({ lang, expectedUrl }) => {
    test(`it should return ${expectedUrl} for lang ${lang}`, () => {
      // when
      const result = getNewsPageUrl(lang);

      // then
      expect(result).toEqual(expectedUrl);
    });
  });
});

describe('getSupportPageUrl', () => {
  const testCases = [
    { lang: 'en', expectedUrl: '/en/support/' },
    { lang: 'fr', expectedUrl: '/fr/support/' },
    { lang: 'es', expectedUrl: '/es/support/' },
    { lang: 'it', expectedUrl: '/it/support/' },
    { lang: 'de-at', expectedUrl: '/de-at/support/' },
    { lang: 'fr-fr', expectedUrl: '/support/' },
    { lang: 'fr-be', expectedUrl: '/fr-be/support/' },
    { lang: 'nl-be', expectedUrl: '/nl-be/support/' },
  ];

  testCases.forEach(({ lang, expectedUrl }) => {
    test(`it should return ${expectedUrl} for lang ${lang}`, () => {
      // when
      const result = getSupportPageUrl(lang);

      // then
      expect(result).toEqual(expectedUrl);
    });
  });
});

describe('linkResolver', () => {
  const testCases = [
    {
      lang: 'fr-fr',
      uid: 'test-uid',
      expectedUrl: '/test-uid',
    },
    {
      lang: 'fr-be',
      uid: 'test-uid',
      expectedUrl: '/fr-be/test-uid',
    },
    {
      lang: 'en',
      uid: 'test-uid',
      expectedUrl: '/en/test-uid',
    },
    {
      lang: 'de-at',
      uid: 'test-uid',
      expectedUrl: '/de-at/test-uid',
    },
  ];

  testCases.forEach(({ lang, uid, expectedUrl }) => {
    test(`it should return ${expectedUrl}`, () => {
      // when
      const result = linkResolver({ type: 'anything', lang, uid });

      // then
      expect(result).toEqual(expectedUrl);
    });
  });

  describe('when document is a news item', () => {
    const testCases = [
      {
        lang: 'fr-fr',
        uid: 'test-uid',
        expectedUrl: '/actualites/test-uid',
      },
      {
        lang: 'fr-be',
        uid: 'test-uid',
        expectedUrl: '/fr-be/actualites/test-uid',
      },
      {
        lang: 'en',
        uid: 'test-uid',
        expectedUrl: '/en/news/test-uid',
      },
      {
        lang: 'de-at',
        uid: 'test-uid',
        expectedUrl: '/de-at/aktuelles/test-uid',
      },
      {
        lang: 'nl-be',
        uid: 'test-uid',
        expectedUrl: '/nl-be/nieuws/test-uid',
      },
    ];

    testCases.forEach(({ lang, uid, expectedUrl }) => {
      test(`it should add prefix for lang ${lang}`, () => {
        // when
        const result = linkResolver({ type: DOCUMENTS.NEWS_ITEM, lang, uid });

        // then
        expect(result).toEqual(expectedUrl);
      });
    });
  });

  describe('when document is an index', () => {
    const testCases = [
      {
        tags: [TAGS.INDEX, 'another-tag'],
        lang: 'fr-fr',
        expectedUrl: '/',
      },
      {
        tags: [TAGS.INDEX],
        lang: 'fr-be',
        expectedUrl: '/fr-be/',
      },
      {
        tags: [TAGS.INDEX],
        lang: 'en',
        expectedUrl: '/en/',
      },
      {
        tags: [TAGS.INDEX],
        lang: 'de-at',
        expectedUrl: '/de-at/',
      },
    ];

    testCases.forEach(({ tags, lang, expectedUrl }) => {
      test(`it should return root url for lang ${lang} when one of tag is index`, () => {
        // when
        const result = linkResolver({ tags, lang });

        // then
        expect(result).toEqual(expectedUrl);
      });
    });

    describe("when document does not have 'tags', 'type' and 'uid'", () => {
      test('it returns locale root url', () => {
        // given
        const locale = 'nl-be';
        const doc = {
          lang: locale,
        };

        // when
        const result = linkResolver(doc);

        // then
        const expectedUrl = `/${locale}/`;
        expect(result).toEqual(expectedUrl);
      });
    });
  });
});
