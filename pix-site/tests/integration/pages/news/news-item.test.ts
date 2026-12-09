import { screen } from '@testing-library/vue';
import { mockNuxtImport, renderSuspended } from '@nuxt/test-utils/runtime';
import { ref } from 'vue';

import NewsItemPage from '../../../../../shared/pages/news/[slug].vue';

const newsItem = {
  uid: 'pix-en-chiffres',
  first_publication_date: '2026-10-21T08:00:00+0000',
  data: {
    title: [{ type: 'heading1', text: 'Pix en chiffres', spans: [] }],
    category: 'Announcement',
    date: '2026-10-21',
    excerpt: [{ type: 'paragraph', text: 'Résumé de l’actualité', spans: [] }],
    body: [{ type: 'paragraph', text: 'Corps de l’actualité', spans: [] }],
    slices: [],
    illustration: {},
  },
};

const { getByUID } = vi.hoisted(() => ({ getByUID: vi.fn() }));

mockNuxtImport('usePrismic', () => {
  return () => ({ client: { getByUID } });
});

mockNuxtImport('useI18n', () => {
  return () => ({ locale: ref('fr-fr'), t: str => str });
});

describe('Integration | Pages | news | news-item', () => {
  test('displays the title, date, category and body of a published news item', async () => {
    // given
    getByUID.mockResolvedValue(newsItem);

    // when
    const { container } = await renderSuspended(NewsItemPage);

    // then
    expect(screen.getByRole('heading', { level: 1, name: 'Pix en chiffres' })).toBeTruthy();
    expect(container.querySelector('.news-item-post__date').textContent).toBe('21 octobre 2026');
    expect(container.querySelector('.news-item-post__category').textContent.trim()).toBe('announcement');
    expect(screen.getByText('Corps de l’actualité')).toBeTruthy();
    expect(screen.queryByText('Preview')).toBeNull();
  });
});
