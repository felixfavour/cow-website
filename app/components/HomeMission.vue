<template>
  <!--
    Where Teams money goes: a statement that writes itself in as you scroll.
    No background of its own, so it sits on whatever the page puts behind it.
  -->
  <section class="home-mission relative pb-24 pt-28 xl:pb-[160px] xl:pt-[170px]">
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
