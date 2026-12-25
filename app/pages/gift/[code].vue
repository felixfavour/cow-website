<template>
  <main class="gift-night relative -mt-[60px] md:-mt-[76px]">
    <GiftOpening :code="code" />
  </main>
</template>

<script setup lang="ts">
const code = String(useRoute().params.code)

// Never searchable, but this is what the church sees when the link lands in a
// chat, so it still gets a title and a picture.
const title = "Someone got your church a gift"
const description = "A year of Cloud of Worship, already paid for. Open it to see who it’s from."
useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogSiteName: "Cloud of Worship", ogType: "website" })
useOgCard("gift")
useHead({
  meta: [
    { name: "robots", content: "noindex" },
    { name: "referrer", content: "strict-origin" },
  ],
})
</script>
