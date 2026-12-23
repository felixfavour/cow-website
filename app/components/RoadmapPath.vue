<template>
  <!--
    Every request as a dot on one line, from idea to shipped. A picture of the
    board below, for the pointer only: the cards carry the same content for
    keyboards and screen readers.
  -->
  <div class="rm-path" :class="{ drawn }" :style="{ gridTemplateColumns: columns }" aria-hidden="true">
    <div v-for="stage in stages" :key="stage.key" class="rm-stretch" :class="`is-${stage.key}`">
      <div class="rm-dots">
        <span
          v-for="dot in stage.dots"
          :key="dot.item.id"
          class="rm-dot"
          :class="{ dim: !visible.has(dot.item.id), lit: litId === dot.item.id, followed: followed(dot.item.id) }"
          :style="{ '--i': dot.i, viewTransitionName: morphId === dot.item.id ? 'roadmap-card' : undefined }"
          :data-title="dot.item.title"
          @click="emit('open', dot.item)"
          @pointerenter="emit('hover', dot.item.id)"
          @pointerleave="emit('hover', null)"
        >
          <PhCheck v-if="stage.key === 'shipped'" weight="bold" />
        </span>
      </div>
      <p class="rm-stretch-label"><b>{{ stage.dots.length }}</b> {{ stage.label }}</p>
    </div>
  </div>
</template>

<script setup>
import { PhCheck } from "@phosphor-icons/vue"

const props = defineProps({
  items: { type: Array, required: true },
  // Ids that match the filters; the rest fade back.
  visible: { type: Set, required: true },
  followed: { type: Function, required: true },
  litId: { type: String, default: null },
  morphId: { type: String, default: null },
})
const emit = defineEmits(["open", "hover"])

const drawn = ref(false)

const stages = computed(() => {
  let i = 0
  return ROADMAP_STAGES.map((stage) => ({
    ...stage,
    dots: props.items.filter((item) => item.stage === stage.key).map((item) => ({ item, i: i++ })),
  }))
})
// Each stretch is as long as what's in it, with room for its label.
const columns = computed(() => stages.value.map((stage) => `minmax(0, ${stage.dots.length + 3}fr)`).join(" "))

onMounted(() => requestAnimationFrame(() => (drawn.value = true)))
</script>

<style scoped>
.rm-path {
  position: relative;
  display: grid;
}
/* The line itself, drawn from idea to shipped. */
.rm-path::before {
  content: "";
  position: absolute;
  /* Runs past the page column to both edges of the screen. */
  left: calc(50% - 50vw);
  right: calc(50% - 50vw);
  top: 19px;
  height: 4px;
  background: linear-gradient(90deg, #e9d5ff 0%, #c084fc 45%, #8a41c9 70%, #0c0f19 100%);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 1.5s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.rm-path.drawn::before {
  transform: none;
}
.rm-dots {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 42px;
  padding: 0 10px;
}
.rm-dot {
  position: relative;
  display: grid;
  place-items: center;
  flex: 0 1 26px;
  aspect-ratio: 1;
  border-radius: 9999px;
  background: #fff;
  border: 3px solid #d8b4fe;
  box-shadow: 0 0 0 4px #fff;
  color: #f8f9fb;
  font-size: 12px;
  cursor: pointer;
  opacity: 0;
  scale: 0;
  transition:
    scale 0.5s cubic-bezier(0.3, 1.5, 0.5, 1) calc(180ms + var(--i) * 32ms),
    opacity 0.3s ease calc(180ms + var(--i) * 32ms),
    translate 0.25s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.rm-path.drawn .rm-dot {
  opacity: 1;
  scale: 1;
}
.rm-path.drawn .rm-dot.dim {
  opacity: 0.22;
  scale: 0.6;
  transition-delay: 0s;
}
.is-next .rm-dot { background: #d8b4fe; border-color: #c084fc; }
.is-now .rm-dot { background: #ff8980; border-color: #8a41c9; }
.is-testing .rm-dot { background: #a855f7; border-color: #8a41c9; }
.is-shipped .rm-dot { background: #0c0f19; border-color: #0c0f19; }
.rm-dot.followed {
  box-shadow: 0 0 0 3px #fff, 0 0 0 6px #8a41c9;
}
.rm-dot:hover,
.rm-dot.lit {
  z-index: 2;
  translate: 0 -6px;
}
.rm-path.drawn .rm-dot:hover,
.rm-path.drawn .rm-dot.lit {
  opacity: 1;
  scale: 1.3;
  transition-delay: 0s;
}
.rm-dot::after {
  content: attr(data-title);
  position: absolute;
  bottom: calc(100% + 11px);
  left: 50%;
  translate: -50% 4px;
  padding: 6px 11px;
  border-radius: 9999px;
  background: #0c0f19;
  color: #f8f9fb;
  font-size: 11px;
  font-weight: 500;
  line-height: 1.3;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease, translate 0.2s cubic-bezier(0.2, 0.7, 0.2, 1);
}
/* The end stretches open their labels inwards, so they stay on screen. */
.is-later .rm-dot::after { left: -4px; translate: 0 4px; }
.is-shipped .rm-dot::after { left: auto; right: -4px; translate: 0 4px; }
.rm-dot:hover::after { opacity: 1; translate: -50% 0; }
.is-later .rm-dot:hover::after,
.is-shipped .rm-dot:hover::after { translate: 0 0; }

.rm-stretch-label {
  margin-top: 8px;
  text-align: center;
  white-space: nowrap;
  font-size: 14px;
  color: #4b5263;
}
.rm-stretch-label b {
  font-weight: 600;
  color: #1a1f2e;
}
@media (prefers-reduced-motion: reduce) {
  .rm-path::before,
  .rm-dot,
  .rm-dot::after {
    transition: none;
  }
}
</style>
