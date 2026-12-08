import { screen } from '@testing-library/vue';
import { mockNuxtImport, renderSuspended } from '@nuxt/test-utils/runtime';
import { ref } from 'vue';

import FaqPersonaPage from '../../../../../../shared/pages/support/faq/[faq-persona].vue';

function buildPostLink({ uid, title }) {
  return {
    link_type: 'Document',
    type: 'support__faq_post',
    id: uid,
    uid,
    slug: uid,
    data: { title: [{ type: 'heading1', text: title, spans: [] }] },
  };
}

const persona = {
  uid: 'particulier',
  data: {
    faq_page_title: [{ text: 'FAQ Particulier' }],
    icon: { url: 'icon.svg' },
    popular_posts_title: [{ text: 'Questions fréquentes' }],
    popular_posts: [{ post: buildPostLink({ uid: 'popular-post', title: 'Titre du post populaire' }) }],
    body: [
      {
        id: 'certification',
        primary: {
          category_name: [{ text: 'Certification' }],
          category_description: [{ text: 'Tout sur la certification' }],
        },
        items: [{ post: buildPostLink({ uid: 'category-post', title: 'Titre du post de catégorie' }) }],
      },
    ],
    contact_form_link: { link_type: 'Any' },
  },
};

const personasList = {
  data: { body: [{ primary: { slug: 'particulier' }, items: [{}] }] },
};

const { getByUID, getSingle } = vi.hoisted(() => ({ getByUID: vi.fn(), getSingle: vi.fn() }));

mockNuxtImport('usePrismic', () => {
  return () => ({ client: { getByUID, getSingle } });
});

mockNuxtImport('useI18n', () => {
  return () => ({ locale: ref('fr-fr'), t: str => str });
});

mockNuxtImport('useRoute', () => {
  return () => ({
    path: '/support/particulier/particulier',
    params: { parent_persona: 'particulier', current_persona: 'particulier' },
  });
});

describe('Integration | Pages | support | faq-persona', () => {
  test('displays a link to each post of the persona, titled from the fetched post links', async () => {
    // given
    getByUID.mockResolvedValue(persona);
    getSingle.mockResolvedValue(personasList);

    // when
    await renderSuspended(FaqPersonaPage);

    // then
    expect(getByUID).toHaveBeenCalledWith(
      'support__persona_faq',
      'particulier',
      expect.objectContaining({ fetchLinks: ['support__faq_post.title'] }),
    );
    expect(screen.getByRole('link', { name: 'Titre du post populaire' }).getAttribute('href')).toBe(
      '/support/particulier/particulier/popular-post',
    );
    expect(screen.getByRole('link', { name: 'Titre du post de catégorie' }).getAttribute('href')).toBe(
      '/support/particulier/particulier/category-post',
    );
  });
});
