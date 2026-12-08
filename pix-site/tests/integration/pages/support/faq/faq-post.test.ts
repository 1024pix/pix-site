import { screen } from '@testing-library/vue';
import { mockNuxtImport, renderSuspended } from '@nuxt/test-utils/runtime';
import { ref } from 'vue';

import FaqPostPage from '../../../../../../shared/pages/support/faq/[faq-post].vue';

const post = {
  data: {
    title: [{ type: 'heading1', text: 'Comment passer une certification ?', spans: [] }],
    content: [{ type: 'paragraph', text: 'Contenu du post', spans: [] }],
    contact_form_link: { link_type: 'Any' },
  },
};

const persona = {
  uid: 'particulier',
  data: {
    faq_page_title: [{ text: 'FAQ Particulier' }],
    icon: { url: 'icon.svg' },
    contact_form_link: { link_type: 'Document', id: 'contact-form-id', uid: 'contact-form', isBroken: false },
  },
};

const { getByUID } = vi.hoisted(() => ({ getByUID: vi.fn() }));

mockNuxtImport('usePrismic', () => {
  return () => ({ client: { getByUID } });
});

mockNuxtImport('useI18n', () => {
  return () => ({ locale: ref('fr-fr'), t: str => str });
});

describe('Integration | Pages | support | faq-post', () => {
  test('displays the post with a link to the contact form', async () => {
    // given
    getByUID.mockImplementation(async type => (type === 'support__faq_post' ? post : persona));

    // when
    await renderSuspended(FaqPostPage);

    // then
    expect(screen.getByRole('heading', { level: 1, name: 'Comment passer une certification ?' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'support.faq.contact-cta' }).getAttribute('href')).toBe(
      '/support/form/contact-form',
    );
  });
});
