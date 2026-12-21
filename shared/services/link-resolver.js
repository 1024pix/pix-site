import * as en from '../translations/en.js';
import * as fr from '../translations/fr.js';
import * as frBe from '../translations/fr-be.js';
import * as frFr from '../translations/fr-fr.js';
import * as es from '../translations/es.js';
import * as it from '../translations/it.js';
import * as deAt from '../translations/de-at.js';
import * as nlBe from '../translations/nl-be.js';
import { DOCUMENTS, TAGS } from './document-fetcher';

const newsPagePrefixes = {
  en:
    en.default['news-page-prefix'].body?.static
    || en.default['news-page-prefix'].b?.s
    || en.default['news-page-prefix'],
  fr:
    fr.default['news-page-prefix'].body?.static
    || fr.default['news-page-prefix'].b?.s
    || fr.default['news-page-prefix'],
  'fr-be':
    frBe.default['news-page-prefix'].body?.static
    || frBe.default['news-page-prefix'].b?.s
    || frBe.default['news-page-prefix'],
  'fr-fr':
    frFr.default['news-page-prefix'].body?.static
    || frFr.default['news-page-prefix'].b?.s
    || frFr.default['news-page-prefix'],
  es:
    es.default['news-page-prefix'].body?.static
    || es.default['news-page-prefix'].b?.s
    || es.default['news-page-prefix'],
  it:
    it.default['news-page-prefix'].body?.static
    || it.default['news-page-prefix'].b?.s
    || it.default['news-page-prefix'],
  'de-at':
    deAt.default['news-page-prefix'].body?.static
    || deAt.default['news-page-prefix'].b?.s
    || deAt.default['news-page-prefix'],
  'nl-be':
    nlBe.default['news-page-prefix'].body?.static
    || nlBe.default['news-page-prefix'].b?.s
    || nlBe.default['news-page-prefix'],
};

function getLocalePrefix(lang) {
  return lang !== 'fr-fr' ? `/${lang}` : '';
}

export function getNewsPageUrl(lang) {
  return `${getLocalePrefix(lang)}/${newsPagePrefixes[lang]}/`;
}

export function getSupportPageUrl(lang) {
  return `${getLocalePrefix(lang)}/support/`;
}

export function linkResolver(doc) {
  const locale = getLocalePrefix(doc.lang);

  // News
  if (doc.type === DOCUMENTS.NEWS_ITEM) {
    return `${getNewsPageUrl(doc.lang)}${doc.uid}`;
  }

  // Support pages
  if (doc.type === 'personas_list') {
    if (!doc.data.body.length) return;

    return doc.data.body.flatMap(({ primary: parentPersona, items }) => {
      const parentPersonaUrl = `${locale}/support/${parentPersona.slug}`;
      const subPersonaUrls = items
        .filter(item => item.sub_persona.uid)
        .map(item => `${parentPersonaUrl}/${item.sub_persona.uid}`);
      return [parentPersonaUrl, ...subPersonaUrls];
    });
  }

  if (doc.type === 'easiware_form') {
    return `${locale}/support/form/${doc.uid}`;
  }

  // Homepage
  if (doc.tags?.includes(TAGS.INDEX)) {
    return `${locale}/`;
  }

  return `${locale}/${doc.uid ?? ''}`;
}

export default linkResolver;
