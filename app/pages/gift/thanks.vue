<template>
  <main class="gift-night relative -mt-[60px] md:-mt-[76px]">
    <!-- The checkout id is only read in the browser. -->
    <ClientOnly>
      <GiftWrapped :checkout-id="checkoutId" method="redirect" />
      <template #fallback><div class="min-h-[100svh]"></div></template>
    </ClientOnly>
  </main>
</template>

<script setup lang="ts">
// Where Bachs sends a giver back to when they paid on its own page.
const route = useRoute()
const checkoutId = String(route.query.checkout_id ?? "")

useHead({
  title: "Your gift | Cloud of Worship",
  meta: [
    { name: "robots", content: "noindex" },
    { name: "referrer", content: "strict-origin" },
  ],
})
</script>
