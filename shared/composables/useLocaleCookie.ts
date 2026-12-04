import type { ReachableLocale } from '~/i18n.config';

const LOCALE_COOKIE_NAME = 'locale';

export default function useLocaleCookie() {
  const appConfig = useAppConfig();
  const runtimeConfig = useRuntimeConfig();

  const domainFrUrl = new URL(appConfig.domainFr);
  const domainOrgUrl = new URL(appConfig.domainOrg);

  const availableLocaleCanonicalNames = runtimeConfig.public.availableLocaleCanonicalNames as Array<string>;
  const availableLocalesByCanonicalName = new Map((runtimeConfig.public.availableLocales as ReachableLocale[]).map(availableLocale => [new Intl.Locale(availableLocale.code).toString(), availableLocale]));
  const defaultLocale = runtimeConfig.public.availableLocales[0] as ReachableLocale;

  const previousLocaleCookieToDelete = useCookie(LOCALE_COOKIE_NAME, {
    maxAge: 31536000, // 1 year
    sameSite: 'strict',
  });

  const localeCookie = useCookie(LOCALE_COOKIE_NAME, {
    domain: runtimeConfig.public.siteDomain === 'ORG' ? domainOrgUrl.hostname : domainFrUrl.hostname,
    maxAge: 31536000, // 1 year
    sameSite: 'strict',
  });

  // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
  function setLocaleCookie(locale: string, callback?: Function): void {
    const localeCanonicalName = Intl.getCanonicalLocales(locale)?.[0];

    if (previousLocaleCookieToDelete.value) {
      previousLocaleCookieToDelete.value = null;
    }

    localeCookie.value = localeCanonicalName;
    if (callback) callback();
  }

  function getBestMatchingLocaleName(localeName: string) {
    if (availableLocaleCanonicalNames.includes(new Intl.Locale(localeName).toString())) {
      return localeName;
    }

    const languageLocaleName = new Intl.Locale(localeName).language;
    if (availableLocaleCanonicalNames.includes(languageLocaleName)) {
      return languageLocaleName;
    }

    return availableLocaleCanonicalNames[0];
  }

  function getBestMatchingLocale(localeName: string) {
    const locale = new Intl.Locale(localeName);
    const canonicalLocaleName = locale.toString();

    if (availableLocalesByCanonicalName.has(canonicalLocaleName)) {
      return availableLocalesByCanonicalName.get(canonicalLocaleName) as ReachableLocale;
    }

    const { language } = locale;
    if (availableLocalesByCanonicalName.has(language)) {
      return availableLocalesByCanonicalName.get(language) as ReachableLocale;
    }

    return defaultLocale;
  }

  return {
    localeCookie,
    setLocaleCookie,
    getBestMatchingLocaleName,
    getBestMatchingLocale,
  };
}
