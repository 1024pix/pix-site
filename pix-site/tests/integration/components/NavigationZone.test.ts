import { screen } from '@testing-library/vue';
import { mockNuxtImport, renderSuspended } from '@nuxt/test-utils/runtime';

import NavigationZone from '../../../../shared/components/slices/NavigationZone.vue';

function buildDirectLink({ name, url }) {
  return {
    categoryName: [],
    afterIcon: null,
    beforeIcon: null,
    alternativeTextForAfterIcon: [],
    alternativeTextForBeforeIcon: [],
    descriptionCategoryTitle: [],
    descriptionCategoryText: [],
    menuLink: { url },
    menuName: [{ text: name }],
    menuSectionTitle: [],
    separator: false,
  };
}

function buildCategoryLink({ category, name, url }) {
  return {
    ...buildDirectLink({ name, url }),
    categoryName: [{ text: category }],
    descriptionCategoryTitle: [{ text: `${category} title` }],
    descriptionCategoryText: [{ text: `${category} text` }],
    menuSectionTitle: [{ text: `${category} section` }],
  };
}

const navigationZoneItems = [
  buildDirectLink({ name: 'Accueil', url: 'https://pix.fr' }),
  buildCategoryLink({ category: 'Nos services', name: 'Défis et compétences', url: 'https://pix.fr/les-tests' }),
  buildCategoryLink({ category: 'Nos services', name: 'Cybersécurité', url: 'https://pix.fr/cybersecurite' }),
  buildCategoryLink({ category: 'À propos', name: 'Notre mission', url: 'https://pix.fr/notre-mission' }),
  buildDirectLink({ name: 'Actualités', url: 'https://pix.fr/actualites' }),
  buildDirectLink({ name: 'Pix Pro', url: 'https://pro.pix.fr/' }),
];

const currentRoute = vi.hoisted(() => ({ path: '/' }));

mockNuxtImport('useRoute', () => {
  return () => currentRoute;
});

async function renderOnPage(path) {
  currentRoute.path = path;
  await renderSuspended(NavigationZone, { props: { navigationZoneItems } });
}

function getActiveItemNames() {
  return [...document.querySelectorAll('.navigation-zone .current-active-link')].map(item =>
    item.textContent.trim(),
  );
}

describe('Integration | Components | NavigationZone', () => {
  test('on a news article whose slug contains a menu link, only "Actualités" is active', async () => {
    // when
    await renderOnPage('/actualites/cybersecurite-deux-defis-pix-pour-adopter-les-bons-reflexes-cyber/');

    // then
    expect(getActiveItemNames()).toEqual(['Actualités']);
  });

  test('on the news list, "Actualités" is active', async () => {
    // when
    await renderOnPage('/actualites');

    // then
    expect(getActiveItemNames()).toEqual(['Actualités']);
  });

  test('on a page linked in a dropdown, the dropdown toggle is active', async () => {
    // when
    await renderOnPage('/cybersecurite/');

    // then
    expect(getActiveItemNames()).toEqual(['Nos services']);
    expect(screen.getByRole('button', { name: 'Nos services' })).toBeTruthy();
  });

  test('on the home page, only "Accueil" is active', async () => {
    // when
    await renderOnPage('/');

    // then
    expect(getActiveItemNames()).toEqual(['Accueil']);
  });

  test('on any other page, "Accueil" and external links are not active', async () => {
    // when
    await renderOnPage('/notre-mission');

    // then
    expect(getActiveItemNames()).toEqual(['À propos']);
  });
});
