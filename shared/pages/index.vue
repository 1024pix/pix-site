<template>
  <locale-choice v-if="!locale" />
</template>

<script setup>
defineI18nRoute(false);
// due to i18n strategy prefix, root path `/` redirect to default local page `/fr`
// we disable i18n route to disable redirect
definePageMeta({
  layout: 'empty',
});

const appConfig = useAppConfig();
const { localeCookie, getBestMatchingLocale } = useLocaleCookie();
const router = useRouter();

const locale = computed(() => {
  if (!localeCookie.value) return undefined;

  const bestMatchingLocale = getBestMatchingLocale(localeCookie.value);
  if (bestMatchingLocale.domain !== appConfig.domainOrg) return undefined;

  return bestMatchingLocale;
});

onBeforeMount(() => {
  if (!locale.value) return;
  return router.replace(`/${locale.value.code}/`);
});
</script>
