<template>
  <dialog
    ref="dialog"
    class="rm-dialog"
    aria-labelledby="rm-dialog-title"
    @cancel.prevent="emit('close')"
    @click.self="emit('close')"
    @keydown.left="canStep && emit('step', -1)"
    @keydown.right="canStep && emit('step', 1)"
  >
    <div v-if="item" class="rm-sheet">
      <div class="rm-top" :style="{ background: type?.bg ?? '#F4EAFE' }">
        <div class="flex items-center justify-between gap-3">
          <RoadmapChip v-if="type" :type="type" />
          <button type="button" class="rm-round ml-auto" aria-label="Close" @click="emit('close')">
            <PhX weight="bold" aria-hidden="true" />
          </button>
        </div>
        <h2 id="rm-dialog-title" class="rm-title">{{ item.title }}</h2>
        <p v-if="item.note" class="rm-note">{{ item.note }}</p>
        <p v-if="added" class="rm-facts">On the board since {{ added }}.</p>
      </div>

      <div class="rm-body">
        <p aria-live="polite">
          <span class="rm-stage">{{ stage.label }}.</span>{{ " " }}
          <span class="text-[#4B5263]">{{ stage.line }}</span>
        </p>
        <ol class="rm-track" :style="{ '--done': stageIndex / (ROADMAP_STAGES.length - 1) }">
          <li
            v-for="(s, i) in ROADMAP_STAGES"
            :key="s.key"
            :class="{ done: i < stageIndex, here: i === stageIndex }"
            :aria-current="i === stageIndex ? 'step' : undefined"
          >
            <i aria-hidden="true"></i>
            <span>{{ s.label }}</span>
          </li>
        </ol>

        <div class="mt-7 flex flex-wrap items-center gap-x-3 gap-y-5">
          <button type="button" class="pill-btn gap-2" :class="{ 'pill-btn-dark': followed }" :aria-pressed="followed" @click="emit('follow')">
            <PhBookmarkSimple :weight="followed ? 'fill' : 'bold'" size="18" aria-hidden="true" />
            {{ followed ? "Following" : "Follow" }}
          </button>
          <button type="button" class="rm-link" @click="copyLink">
            <PhLink weight="bold" size="17" aria-hidden="true" />
            <span aria-live="polite">{{ copied ? "Link copied" : "Copy link" }}</span>
          </button>
          <div v-if="canStep" class="ml-auto flex gap-1">
            <button type="button" class="rm-round" aria-label="Previous request" @click="emit('step', -1)">
              <PhArrowLeft weight="bold" aria-hidden="true" />
            </button>
            <button type="button" class="rm-round" aria-label="Next request" @click="emit('step', 1)">
              <PhArrowRight weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>
        <p class="mt-5 text-[14px] leading-[1.4] text-[#4B5263]">
          {{ followed ? "Saved on this device. Come back to see if it has moved." : "Follow it and we'll show you when it moves." }}
        </p>
      </div>
    </div>
  </dialog>
</template>

<script setup>
import { PhArrowLeft, PhArrowRight, PhBookmarkSimple, PhLink, PhX } from "@phosphor-icons/vue"

const props = defineProps({
  item: { type: Object, default: null },
  followed: { type: Boolean, default: false },
  canStep: { type: Boolean, default: false },
})
const emit = defineEmits(["close", "follow", "step"])

const dialog = ref(null)
const copied = ref(false)
let copiedTimer

const type = computed(() => roadmapType(props.item?.type))
const stageIndex = computed(() => Math.max(0, roadmapStageIndex(props.item?.stage)))
const stage = computed(() => ROADMAP_STAGES[stageIndex.value])
const added = computed(() => {
  if (!props.item?.added) return ""
  // The date has no time zone, so read and print it in the same one.
  return new Date(`${props.item.added}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
})

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(`${location.origin}/roadmap?item=${props.item.id}`)
    copied.value = true
    clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => (copied.value = false), 2000)
  } catch {
    // Clipboard blocked. The address bar holds the same link.
  }
}

watch(() => props.item?.id, () => (copied.value = false))

const lock = (on) => (document.documentElement.style.overflow = on ? "hidden" : "")

defineExpose({
  show() {
    if (!dialog.value?.open) dialog.value?.showModal()
    lock(true)
  },
  hide() {
    dialog.value?.close()
    lock(false)
  },
})

onBeforeUnmount(() => {
  clearTimeout(copiedTimer)
  lock(false)
})
</script>

<style scoped>
.rm-dialog {
  width: min(600px, calc(100vw - 32px));
  max-width: none;
  max-height: calc(100dvh - 32px);
  margin: auto;
  padding: 0;
  border-radius: 28px;
  background: #fff;
  color: #1a1f2e;
  overflow: auto;
  box-shadow: 0 30px 70px -20px rgba(12, 15, 25, 0.55);
  view-transition-name: roadmap-card;
}
.rm-dialog::backdrop {
  background: rgba(12, 15, 25, 0.6);
  backdrop-filter: blur(6px);
}
.rm-top {
  padding: 22px 24px 28px;
}
.rm-title {
  margin-top: 40px;
  font-size: clamp(36px, 7vw, 48px);
  font-weight: 700;
  line-height: 0.95;
  letter-spacing: -0.01em;
  text-wrap: balance;
}
.rm-note {
  margin-top: 12px;
  max-width: 440px;
  font-size: 18px;
  line-height: 1.4;
}
.rm-body {
  padding: 26px 24px 28px;
}
.rm-stage {
  font-weight: 600;
}
.rm-round {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 9999px;
  font-size: 17px;
  transition: background-color 0.2s ease;
}
.rm-round:hover {
  background: rgba(138, 65, 201, 0.12);
}
.rm-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 44px;
  padding: 0 14px;
  border-radius: 9999px;
  font-weight: 500;
  transition: background-color 0.2s ease;
}
.rm-link:hover {
  background: #f3eafb;
}
.rm-round:focus-visible,
.rm-link:focus-visible {
  outline: 2px solid #8a41c9;
  outline-offset: 2px;
}
.rm-facts {
  margin-top: 14px;
  font-size: 15px;
  color: #4b5263;
}

/* Five stops, with the line filled up to where the request is. */
.rm-track {
  position: relative;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  margin-top: 22px;
}
.rm-track::before,
.rm-track::after {
  content: "";
  position: absolute;
  top: 8px;
  left: 10%;
  width: 80%;
  height: 4px;
  border-radius: 9999px;
  background: #f4eafe;
}
.rm-track::after {
  background: #8a41c9;
  transform: scaleX(var(--done));
  transform-origin: left;
  transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.rm-track li {
  position: relative;
  z-index: 1;
  display: grid;
  justify-items: center;
  gap: 9px;
  text-align: center;
  font-size: 13px;
  line-height: 1.2;
  color: #6e7787;
}
.rm-track i {
  width: 20px;
  height: 20px;
  border-radius: 9999px;
  border: 4px solid #fff;
  background: #d9c0ee;
  transition: background-color 0.4s ease, box-shadow 0.4s ease;
}
.rm-track .done i {
  background: #8a41c9;
}
.rm-track .here {
  font-weight: 600;
  color: #1a1f2e;
}
.rm-track .here i {
  background: #8a41c9;
  box-shadow: 0 0 0 4px #d9c0ee;
}
@media (prefers-reduced-motion: reduce) {
  .rm-track::after,
  .rm-track i {
    transition: none;
  }
}
</style>
