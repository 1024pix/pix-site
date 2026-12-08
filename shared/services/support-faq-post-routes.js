const FAQ_POST_TYPE = 'support__faq_post';

// FAQ posts don't know which persona they belong to: their URL
// (/support/[parent_persona]/[current_persona]/[post_uid]) can only be built
// by walking personas_list → support__persona_faq → support__faq_post.
export function getSupportFaqPostRoutes({ personasLists, faqPersonas }) {
  return personasLists.flatMap(({ lang, data }) => {
    const locale = lang !== 'fr-fr' ? `/${lang}` : '';

    return data.body.flatMap(({ primary: parentPersona, items }) => {
      return items.flatMap(({ sub_persona: subPersona }) => {
        const faqPersona = faqPersonas.find(faq => faq.uid === subPersona.uid && faq.lang === lang);
        if (!faqPersona) return [];

        return getFaqPostUids(faqPersona).map(postUid => `${locale}/support/${parentPersona.slug}/${faqPersona.uid}/${postUid}`);
      });
    });
  });
}

function getFaqPostUids({ lang, data }) {
  const postLinks = [
    ...(data.body ?? []).flatMap(({ items }) => items.map(({ post }) => post)),
    ...(data.popular_posts ?? []).map(({ post }) => post),
  ];

  // Broken links, or links to a post in another locale (fetched by uid in the
  // persona's locale), would 404 at prerender time and fail the whole build.
  const postUids = postLinks
    .filter(post => post?.type === FAQ_POST_TYPE && post.uid && !post.isBroken && post.lang === lang)
    .map(post => post.uid);

  return [...new Set(postUids)];
}
