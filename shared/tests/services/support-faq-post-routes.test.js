import { getSupportFaqPostRoutes } from '../../services/support-faq-post-routes.js';

function buildPostLink(uid, overrides = {}) {
  return { link_type: 'Document', type: 'support__faq_post', uid, lang: 'fr-fr', isBroken: false, ...overrides };
}

function buildPersonasList({ lang, parentPersonas }) {
  return {
    lang,
    data: {
      body: parentPersonas.map(({ slug, subPersonaUids }) => ({
        primary: { slug },
        items: subPersonaUids.map(uid => ({ sub_persona: { uid } })),
      })),
    },
  };
}

function buildFaqPersona({ uid, lang, categoryPostUids = [], popularPostUids = [] }) {
  return {
    uid,
    lang,
    data: {
      body: [{ items: categoryPostUids.map(postUid => ({ post: buildPostLink(postUid, { lang }) })) }],
      popular_posts: popularPostUids.map(postUid => ({ post: buildPostLink(postUid, { lang }) })),
    },
  };
}

describe('getSupportFaqPostRoutes', () => {
  test('it should build a route for each post of each FAQ persona', () => {
    // given
    const personasLists = [
      buildPersonasList({
        lang: 'fr-fr',
        parentPersonas: [
          { slug: 'enseignement-sup', subPersonaUids: ['etudiant-e', 'enseignant'] },
          { slug: 'particulier', subPersonaUids: ['particulier'] },
        ],
      }),
    ];
    const faqPersonas = [
      buildFaqPersona({ uid: 'etudiant-e', lang: 'fr-fr', categoryPostUids: ['post-1', 'post-2'] }),
      buildFaqPersona({ uid: 'enseignant', lang: 'fr-fr', categoryPostUids: ['post-3'] }),
      buildFaqPersona({ uid: 'particulier', lang: 'fr-fr', categoryPostUids: ['post-1'] }),
    ];

    // when
    const routes = getSupportFaqPostRoutes({ personasLists, faqPersonas });

    // then
    expect(routes).toEqual([
      '/support/enseignement-sup/etudiant-e/post-1',
      '/support/enseignement-sup/etudiant-e/post-2',
      '/support/enseignement-sup/enseignant/post-3',
      '/support/particulier/particulier/post-1',
    ]);
  });

  test('it should prefix routes with the locale when it is not fr-fr', () => {
    // given
    const personasLists = [
      buildPersonasList({ lang: 'fr-be', parentPersonas: [{ slug: 'citoyen-ne', subPersonaUids: ['citoyen-ne'] }] }),
    ];
    const faqPersonas = [
      buildFaqPersona({ uid: 'citoyen-ne', lang: 'fr-fr', categoryPostUids: ['wrong-lang-post'] }),
      buildFaqPersona({ uid: 'citoyen-ne', lang: 'fr-be', categoryPostUids: ['post-1'] }),
    ];

    // when
    const routes = getSupportFaqPostRoutes({ personasLists, faqPersonas });

    // then
    expect(routes).toEqual(['/fr-be/support/citoyen-ne/citoyen-ne/post-1']);
  });

  test('it should prefix routes with the de-at locale', () => {
    // given
    const personasLists = [
      buildPersonasList({ lang: 'de-at', parentPersonas: [{ slug: 'privatperson', subPersonaUids: ['privatperson'] }] }),
    ];
    const faqPersonas = [buildFaqPersona({ uid: 'privatperson', lang: 'de-at', categoryPostUids: ['post-1'] })];

    // when
    const routes = getSupportFaqPostRoutes({ personasLists, faqPersonas });

    // then
    expect(routes).toEqual(['/de-at/support/privatperson/privatperson/post-1']);
  });

  test('it should include popular posts only once', () => {
    // given
    const personasLists = [
      buildPersonasList({ lang: 'fr-fr', parentPersonas: [{ slug: 'particulier', subPersonaUids: ['particulier'] }] }),
    ];
    const faqPersonas = [
      buildFaqPersona({
        uid: 'particulier',
        lang: 'fr-fr',
        categoryPostUids: ['post-1'],
        popularPostUids: ['post-1', 'popular-post'],
      }),
    ];

    // when
    const routes = getSupportFaqPostRoutes({ personasLists, faqPersonas });

    // then
    expect(routes).toEqual(['/support/particulier/particulier/post-1', '/support/particulier/particulier/popular-post']);
  });

  test('it should ignore broken, empty or non FAQ post links', () => {
    // given
    const personasLists = [
      buildPersonasList({ lang: 'fr-fr', parentPersonas: [{ slug: 'particulier', subPersonaUids: ['particulier'] }] }),
    ];
    const faqPersona = buildFaqPersona({ uid: 'particulier', lang: 'fr-fr', categoryPostUids: ['post-1'] });
    faqPersona.data.body[0].items.push(
      { post: { link_type: 'Document', type: 'broken_type', isBroken: true } },
      { post: buildPostLink('other-type', { type: 'simple_page' }) },
      { post: { link_type: 'Document' } },
    );
    faqPersona.data.popular_posts.push({});

    // when
    const routes = getSupportFaqPostRoutes({ personasLists, faqPersonas: [faqPersona] });

    // then
    expect(routes).toEqual(['/support/particulier/particulier/post-1']);
  });

  test('it should ignore links to posts in another locale than the FAQ persona', () => {
    // given
    const personasLists = [
      buildPersonasList({ lang: 'fr-be', parentPersonas: [{ slug: 'citoyen-ne', subPersonaUids: ['citoyen-ne'] }] }),
    ];
    const faqPersona = buildFaqPersona({ uid: 'citoyen-ne', lang: 'fr-be', categoryPostUids: ['post-1'] });
    faqPersona.data.body[0].items.push({ post: buildPostLink('fr-fr-post', { lang: 'fr-fr' }) });
    faqPersona.data.popular_posts.push({ post: buildPostLink('fr-fr-popular-post', { lang: 'fr-fr' }) });

    // when
    const routes = getSupportFaqPostRoutes({ personasLists, faqPersonas: [faqPersona] });

    // then
    expect(routes).toEqual(['/fr-be/support/citoyen-ne/citoyen-ne/post-1']);
  });

  test('it should ignore sub personas without FAQ persona document', () => {
    // given
    const personasLists = [
      buildPersonasList({ lang: 'fr-fr', parentPersonas: [{ slug: 'particulier', subPersonaUids: ['unknown'] }] }),
    ];

    // when
    const routes = getSupportFaqPostRoutes({ personasLists, faqPersonas: [] });

    // then
    expect(routes).toEqual([]);
  });
});
