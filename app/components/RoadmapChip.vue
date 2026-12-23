<template>
  <!-- The app's slide chip. `as="button"` makes it a filter, in a larger size. -->
  <component
    :is="as"
    class="rm-type"
    :class="{ plain }"
    :style="{ '--bg': type.bg, '--border': type.border, '--ink': type.ink }"
  >
    <component :is="type.icon" aria-hidden="true" />{{ type.key }}
  </component>
</template>

<script setup>
defineProps({
  type: { type: Object, required: true },
  as: { type: String, default: "span" },
  // No border, as the app draws it on dark grounds.
  plain: { type: Boolean, default: false },
})
</script>

<style scoped>
.rm-type {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border: 1px solid var(--border);
  border-radius: 9999px;
  background: var(--bg);
  color: var(--ink);
  font-size: 12px;
  font-weight: 500;
  line-height: 16px;
  white-space: nowrap;
}
.rm-type.plain {
  border-color: transparent;
}
.rm-type svg {
  width: 16px;
  height: 16px;
}
button.rm-type {
  gap: 6px;
  height: 44px;
  padding: 0 15px 0 12px;
  font-size: 15px;
  transition: background-color 0.2s ease, color 0.2s ease, opacity 0.2s ease;
}
button.rm-type svg {
  width: 20px;
  height: 20px;
}
button.rm-type:hover {
  box-shadow: inset 0 0 0 1px var(--border);
}
button.rm-type[aria-pressed="true"] {
  border-color: var(--ink);
  background: var(--ink);
  color: #fff;
}
button.rm-type:focus-visible {
  outline: 2px solid #8a41c9;
  outline-offset: 2px;
}
</style>
