<template>
  <div class="rm-card" :class="[`is-${item.stage}`, { lit }]">
    <div class="flex items-center justify-between gap-2">
      <RoadmapChip v-if="type" :type="type" :plain="item.stage === 'now'" />
      <button
        type="button"
        class="rm-follow ml-auto"
        :class="{ on: followed }"
        :aria-pressed="followed"
        :aria-label="`Follow ${item.title}`"
        :title="followed ? 'Following' : 'Follow'"
        @click="emit('follow')"
      >
        <PhBookmarkSimple :weight="followed ? 'fill' : 'regular'" aria-hidden="true" />
      </button>
    </div>
    <h3 class="rm-card-title">
      <!-- Covers the whole card, under the follow button. -->
      <button type="button" class="rm-card-open" aria-haspopup="dialog" @click="emit('open')">{{ item.title }}</button>
    </h3>
    <p v-if="item.note" class="rm-card-note">{{ item.note }}</p>
    <p v-if="item.stage === 'now'" class="rm-live"><i aria-hidden="true"></i>In the works</p>
  </div>
</template>

<script setup>
import { PhBookmarkSimple } from "@phosphor-icons/vue"

const props = defineProps({
  item: { type: Object, required: true },
  followed: { type: Boolean, default: false },
  // The matching dot on the path is under the pointer.
  lit: { type: Boolean, default: false },
})
const emit = defineEmits(["open", "follow"])

const type = computed(() => roadmapType(props.item.type))
</script>

<style scoped>
/* A div on purpose: the blog styles in main.css recolour every article. */
.rm-card {
  position: relative;
  padding: 16px 16px 18px;
  border-radius: 20px;
  background: #fff;
  color: #1a1f2e;
  box-shadow: 0 0 0 0 #d9c0ee;
  transition: transform 0.25s cubic-bezier(0.2, 0.7, 0.2, 1), box-shadow 0.25s cubic-bezier(0.2, 0.7, 0.2, 1);
}
/* The pill buttons' ledge, under a card. */
.rm-card:hover,
.rm-card:has(:focus-visible),
.rm-card.lit {
  transform: translateY(-5px);
  box-shadow: 0 5px 0 0 #d9c0ee, 0 22px 34px -20px rgba(76, 29, 149, 0.35);
}
.rm-card:active {
  transform: translateY(-1px);
  box-shadow: 0 1px 0 0 #d9c0ee;
}
.rm-card-title {
  margin-top: 18px;
  font-size: 25px;
  font-weight: 700;
  line-height: 1.02;
  letter-spacing: -0.01em;
  text-wrap: balance;
}
.rm-card-open {
  text-align: left;
  outline: none;
}
.rm-card-open::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 20px;
}
.rm-card-open:focus-visible::after {
  outline: 2px solid #8a41c9;
  outline-offset: 3px;
}
.rm-card-note {
  margin-top: 8px;
  font-size: 15px;
  line-height: 1.4;
  color: #4b5263;
}
.rm-follow {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  margin: -4px -6px -4px 0;
  border-radius: 9999px;
  font-size: 20px;
  color: #6e7787;
  transition: background-color 0.2s ease, color 0.2s ease;
}
.rm-follow:hover {
  background: #f3eafb;
  color: #8a41c9;
}
.rm-follow.on {
  color: #8a41c9;
}
.rm-follow.on svg {
  animation: rm-pop 0.45s cubic-bezier(0.3, 1.6, 0.5, 1);
}
.rm-follow:focus-visible {
  outline: 2px solid #8a41c9;
  outline-offset: 1px;
}
@keyframes rm-pop {
  0% { transform: scale(0.5) rotate(-14deg); }
  60% { transform: scale(1.25) rotate(4deg); }
}

/* What we're building now is the one dark card on the board. */
.rm-card.is-now {
  overflow: hidden;
  border-radius: 28px;
  padding: 20px 20px 24px;
  background: radial-gradient(130% 90% at 100% 0%, #6b17a9 0%, rgba(107, 23, 169, 0) 62%), #0c0f19;
  color: #f8f9fb;
}
.rm-card.is-now .rm-card-title {
  margin-top: 34px;
  font-size: 32px;
}
.rm-card.is-now .rm-card-open::after {
  border-radius: 28px;
}
.rm-card.is-now .rm-card-open:focus-visible::after {
  outline-color: #c084fc;
  outline-offset: -5px;
}
.rm-card.is-now .rm-card-note {
  color: #d5d8e0;
}
.rm-card.is-now .rm-follow {
  color: #f8f9fb;
}
.rm-card.is-now .rm-follow:hover {
  background: rgba(255, 255, 255, 0.14);
}
.rm-live {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  font-size: 13px;
  font-weight: 500;
}
.rm-live i {
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  background: #ff8980;
  animation: rm-live 2s ease-out infinite;
}
@keyframes rm-live {
  from { box-shadow: 0 0 0 0 rgba(255, 137, 128, 0.6); }
  to { box-shadow: 0 0 0 9px rgba(255, 137, 128, 0); }
}
@media (prefers-reduced-motion: reduce) {
  .rm-card,
  .rm-card:hover,
  .rm-card:has(:focus-visible),
  .rm-card.lit {
    transform: none;
    transition: none;
  }
  .rm-live i,
  .rm-follow.on svg {
    animation: none;
  }
}
</style>
