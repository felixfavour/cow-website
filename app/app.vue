<template>
  <div>
    <!-- Horizon announcement paused for now; re-add <AnnouncementBanner /> to bring it back. -->
    <Navbar v-if="!isPillar" />
    <NuxtPage />
    <Footer v-if="!isPillar" :class="{ 'footer-over': footerOver }" />
    <CookieConsent />
  </div>
</template>

<script setup lang="ts">
/**
 * Site-wide canonical URL, derived from the current route.
 *
 * Pages needing something other than the plain path (blog pagination, for
 * example) register their own link with `key: "canonical"`, which wins because
 * page setup runs after app.vue's.
 */
const SITE_URL = "https://cloudofworship.com"
const route = useRoute()
// Match on the route name, not the path: pillar.cloudofworship.com serves this
// page at "/" (see router.options.ts), so the path alone can't identify it.
const isPillar = computed(() => route.name === "pillar")

// Pages that end on the pinned "Sunday’s coming" section, which the footer
// slides up over.
const FOOTER_OVER_ROUTES = ["/", "/pricing"]
const footerOver = computed(() =>
  FOOTER_OVER_ROUTES.includes(route.path.replace(/(.)\/+$/, "$1"))
)

const canonical = computed(() =>
  isPillar.value ? `${SITE_URL}/pillar` : `${SITE_URL}${route.path.replace(/(.)\/+$/, "$1")}`
)

useHead({
  link: [{ rel: "canonical", href: canonical, key: "canonical" }],
})

// Default og:url to the same address. Pages that set their own still win; a
// site-wide hard-coded value sent the homepage URL for every page that didn't.
useSeoMeta({ ogUrl: canonical })
</script>

<style>
/* On the home and pricing pages the footer slides up over the pinned last section: it is
   pulled up a screen into the space the page leaves for it, and is at least a
   screen tall so it covers that section completely. */
footer.footer-over {
  z-index: 3;
  margin-top: -100svh;
  min-height: 100svh;
}

.page-enter-active,
.page-leave-active {
  transition: all 0.4s;
}
.page-enter-from,
.page-leave-to {
  opacity: 0;
  filter: blur(1rem);
}
</style>
