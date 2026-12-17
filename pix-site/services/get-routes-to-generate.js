import * as prismic from '@prismicio/client';
import { getNewsPageUrl, linkResolver } from '../../shared/services/link-resolver.js';
import { getSupportFaqPostRoutes } from '../../shared/services/support-faq-post-routes.js';

const NEWS_ITEM_TYPE = 'news_item';

export const getRoutesToGenerate = async function ({ locales }) {
  const client = await prismic.createClient('https://pix-site.cdn.prismic.io/api/v2');

  // Fetching the first page to get the total page count
  const { routes, totalPages } = await getRoutesInPage(client, 1, locales);

  // … then fetching as many pages as needed based on total page count
  for (let page = 2; page <= totalPages; page++) {
    const { routes: nextPageRoutes } = await getRoutesInPage(client, page, locales);
    routes.push(...nextPageRoutes);
  }

  // News items are excluded from the query above because the news page lists them whatever their tags
  routes.push(...(await getNewsItemRoutesToGenerate(client, locales)));

  // FAQ posts are excluded from the query above because the linkResolver can't build their URL
  routes.push(...(await getSupportFaqPostRoutesToGenerate(client, locales)));

  // The news page isn't a Prismic document, so it isn't returned by the query above
  routes.push(...locales.map(({ code }) => getNewsPageUrl(code)));

  // Is it really needed?
  if (process.env.SITE_DOMAIN === 'FR') {
    routes.push('/support/');
  }

  // Is it really needed?
  if (process.env.SITE_DOMAIN === 'ORG') {
    routes.push('/');

    routes.push('/fr/support/');
    routes.push('/fr-be/support/');
    routes.push('/en/support/');
    routes.push('/nl-be/support/');
  }

  console.info(`${routes.length} routes will be generated`);
  return routes;
};

async function getRoutesInPage(prismicClient, page, locales) {
  const supportPageFilter = [
    prismic.filter.not('document.type', 'support__faq_post'),
    prismic.filter.not('document.type', 'support__persona_faq'),
  ];

  const { results, total_pages: totalPages } = await prismicClient.get({
    filters: [
      prismic.filter.at('document.tags', ['pix-site']),
      prismic.filter.not('document.tags', ['fragment']),
      prismic.filter.not('document.type', NEWS_ITEM_TYPE),
      ...supportPageFilter,
    ],
    pageSize: 100,
    page,
    lang: '*',
  });

  const routes = filterDocumentsInLocales(results, locales)
    .filter(({ uid, type }) => {
      return Boolean(uid) || type === 'personas_list';
    })
    .flatMap(linkResolver);

  return { totalPages, routes };
}

async function getNewsItemRoutesToGenerate(prismicClient, locales) {
  const newsItems = await prismicClient.getAllByType(NEWS_ITEM_TYPE, { lang: '*' });

  return filterDocumentsInLocales(newsItems, locales)
    .filter(({ uid }) => Boolean(uid))
    .map(linkResolver);
}

async function getSupportFaqPostRoutesToGenerate(prismicClient, locales) {
  const personasLists = await prismicClient.getAllByType('personas_list', {
    filters: [prismic.filter.at('document.tags', ['pix-site'])],
    lang: '*',
  });
  const faqPersonas = await prismicClient.getAllByType('support__persona_faq', { lang: '*' });

  return getSupportFaqPostRoutes({
    personasLists: filterDocumentsInLocales(personasLists, locales),
    faqPersonas,
  });
}

function filterDocumentsInLocales(documents, locales) {
  const localesToBuild = locales.map(({ code }) => code);
  return documents.filter(({ lang }) => localesToBuild.includes(lang));
}
