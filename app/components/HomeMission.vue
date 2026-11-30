<template>
  <!--
    Where Teams money goes: a statement that writes itself in as you scroll.
    Plain white, edge to edge.
    On desktop it is a full screen tall, with the statement in the middle.
  -->
  <section
    class="home-mission relative flex flex-col justify-center bg-white pb-24 pt-28 lg:min-h-[100svh] lg:py-[120px]"
  >
    <div class="mx-auto flex max-w-[880px] flex-col items-center px-5">
      <RevealText
        as="h2"
        :lines="[copy]"
        scrub
        :range="[0.82, 0.32]"
        class="mission-copy text-center font-bold text-[#1A1F2E]"
      />
      <a href="/open-source#initiative" class="pill-btn mt-10">See where it goes</a>
    </div>
  </section>
</template>

<script setup>
const copy =
  "90% of profits from Teams plan sales go directly to efforts pushing the gospel forward in churches across Africa and other regions. Your subscription helps equip ministries with the tools they need to spread the good news."
</script>

<style scoped>
/* The same size as the screen projection statement further up the page. */
.mission-copy {
  font-size: clamp(30px, 4.6vw, 47px);
  line-height: 0.98;
}
</style>
