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

const { localeCookie, getBestMatchingLocaleName } = useLocaleCookie();
const locale = localeCookie.value;
const router = useRouter();

onBeforeMount(() => {
  if (localeCookie.value) {
    return router.replace(`/${getBestMatchingLocaleName(localeCookie.value)}/`);
  }
});
</script>
