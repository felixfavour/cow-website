<template>
  <!--
    A price whose digits roll to their new values. Characters are matched from
    the right, so units stay units when the price gains a digit. Screen readers
    get the plain price.
  -->
  <span class="rolling">
    <span class="sr-only">{{ value }}</span>
    <span class="cells" aria-hidden="true">
      <template v-for="cell in cells" :key="cell.key">
        <span v-if="cell.digit !== null" class="cell digit">
          <span class="reel" :style="{ transform: `translateY(${cell.digit * -10}%)`, transitionDelay: `${cell.place * 30}ms` }">
            <span v-for="n in 10" :key="n">{{ n - 1 }}</span>
          </span>
        </span>
        <span v-else class="cell">{{ cell.char }}</span>
      </template>
    </span>
  </span>
</template>

<script setup lang="ts">
const props = defineProps<{ value: string }>()

const cells = computed(() => {
  const chars = [...props.value]
  const start = chars.findIndex((c) => /\d/.test(c))
  return chars.map((char, i) => {
    const place = chars.length - 1 - i
    const digit = /\d/.test(char) ? Number(char) : null
    // The currency sign is matched from the left, everything else by its place.
    const key = i < start ? `sign-${i}` : `${digit === null ? char : "digit"}-${place}`
    return { char, digit, place, key }
  })
})
</script>

<style scoped>
/* The site sets every element in Geist, so nested ones must ask for the price's font. */
.rolling,
.rolling * {
  font-family: inherit;
}
.rolling,
.cells {
  display: inline-flex;
}
.cells {
  line-height: 1.15;
  white-space: pre;
}
/* Digits that weren't there before come into focus as the others roll. */
.cell {
  height: 1.15em;
  animation: focus-in 0.75s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.digit {
  overflow: hidden;
}
.reel {
  display: grid;
  justify-items: center;
  transition: transform 0.75s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.reel > span {
  height: 1.15em;
}
@keyframes focus-in {
  from {
    opacity: 0;
    filter: blur(10px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .cell {
    animation: none;
  }
  .reel {
    transition: none;
  }
}
</style>
