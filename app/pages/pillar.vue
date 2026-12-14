<script setup>
import { ref, onMounted, onUnmounted } from "vue"
import { PhArrowRight, PhX, PhPlay, PhCheck } from "@phosphor-icons/vue"
import PillarSky from "../components/PillarSky.vue"
import PillarMorph from "../components/PillarMorph.vue"
const description =
  "Pillar is a presentation agent for churches. Share your service plan and Pillar finds the songs and Scripture and builds your slides."
useSeoMeta({
  title: "Pillar | Cloud of Worship",
  description,
  ogTitle: "Turn your service plan into Sunday’s slides",
  ogDescription: description,
})
const paused = ref(false),
  modal = ref(false),
  dialog = ref(),
  email = ref(""),
  joined = ref(false),
  pending = ref(false),
  error = ref(false)
const tasks = [
  "plans Sunday’s service.",
  "finds song lyrics.",
  "adds Bible verses.",
  "builds your slides.",
]
const task = ref(0)
const demo = ref()
const player = ref()
const demoOpen = ref(false)

function playDemo(event) {
  const start = event.currentTarget.getBoundingClientRect()
  demoOpen.value = true
  demo.value.showModal()
  const end = demo.value.getBoundingClientRect()
  if (!paused.value) {
    demo.value.animate(
      [
        {
          transformOrigin: "top left",
          transform: `translate(${start.left - end.left}px, ${start.top - end.top}px) scale(${start.width / end.width}, ${start.height / end.height})`,
        },
        { transformOrigin: "top left", transform: "none" },
      ],
      { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" },
    )
  }
  player.value.play().catch(() => {})
}

function stopDemo() {
  player.value.pause()
  player.value.currentTime = 0
  demoOpen.value = false
}

let media
function motion() {
  paused.value = media.matches
}
onMounted(() => {
  media = matchMedia("(prefers-reduced-motion: reduce)")
  motion()
  media.addEventListener("change", motion)
})
onUnmounted(() => media?.removeEventListener("change", motion))
function show() {
  modal.value = true
  dialog.value.showModal()
}
async function submit() {
  if (pending.value) return
  pending.value = true
  error.value = false
  try {
    const result = await $fetch(
      "https://api.cloudofworship.com/api/v1/pillar/waitlist",
      {
        method: "POST",
        body: { email: email.value.trim() },
        timeout: 12000,
      },
    )
    if (!result?.joined) throw Error()
    joined.value = true
  } catch {
    error.value = true
  } finally {
    pending.value = false
  }
}
</script>
<template>
  <main class="pillar" :class="{ still: paused || modal || demoOpen }">
    <PillarSky :paused="paused || modal || demoOpen" />
    <header>
      <a href="/"
        ><img
          src="/logo/cloud-of-worship-all-white.png"
          width="166"
          alt="Cloud of Worship"
      /></a>
    </header>
    <section>
      <PillarMorph
        :paused="paused || modal || demoOpen"
        @change="task = $event"
      />
      <h1
        aria-label="Pillar, agent that plans Sunday’s service, finds song lyrics, adds Bible verses and builds your slides."
      >
        <span class="intro">
          <span aria-hidden="true">Pillar,</span>
          <button
            class="demo-preview"
            type="button"
            aria-label="Play the Pillar demo"
            @click="playDemo"
          >
            <img src="/videos/pillar-demo-poster.webp" alt="" />
            <PhPlay weight="fill" />
          </button>
          <span aria-hidden="true">agent that</span>
        </span>
        <span class="tasks" aria-hidden="true">
          <Transition name="swap">
            <span :key="task" class="task"
              ><span
                v-for="(word, i) in tasks[task].split(' ')"
                :key="i"
                :style="{ '--order': i }"
                >{{ word }}</span
              ></span
            >
          </Transition>
        </span>
      </h1>
      <button class="pill-btn join" @click="show">
        {{ joined ? "You’re on the waitlist" : "Join the waitlist"
        }}<PhArrowRight :size="21" weight="bold" />
      </button>
    </section>
    <dialog
      ref="demo"
      class="demo-dialog"
      aria-label="Pillar demo"
      @close="stopDemo"
      @click.self="demo.close()"
    >
      <video
        ref="player"
        src="/videos/pillar-demo-15s.mp4"
        controls
        playsinline
        preload="none"
        poster="/videos/pillar-demo-poster.webp"
        aria-label="Pillar product demo"
      />
      <button
        type="button"
        class="close circle glass"
        aria-label="Close demo"
        @click="demo.close()"
      >
        <PhX :size="18" />
      </button>
    </dialog>
    <dialog
      ref="dialog"
      aria-labelledby="pillar-title"
      @close="modal = false"
      @click.self="dialog.close()"
    >
      <div class="box">
        <button
          class="close circle glass"
          aria-label="Close"
          @click="dialog.close()"
        >
          <PhX :size="18" />
        </button>
        <img
          class="mini"
          :src="
            '/images/pillar-mascot.svg' +
            (paused ? '' : joined ? '#celebrate' : '#greeting')
          "
          alt=""
        />
        <h2 id="pillar-title">
          {{ joined ? "You’re on the list!" : "Join the Pillar waitlist" }}
        </h2>
        <p>
          {{
            joined
              ? "We’ll email you when your invitation is ready."
              : "Be among the first to try Pillar with your church."
          }}
        </p>
        <button v-if="joined" class="pill-btn" @click="dialog.close()">
          <PhCheck /> Done
        </button>
        <form v-else @submit.prevent="submit">
          <label for="address">Email address</label>
          <input
            id="address"
            v-model="email"
            type="email"
            maxlength="254"
            autocomplete="email"
            required
            autofocus
            placeholder="you@church.org"
            :disabled="pending"
          />
          <p v-if="error" role="alert">
            We couldn’t save your email. Please try again or email
            <a href="mailto:hello@cloudofworship.com?subject=Pillar%20waitlist"
              >hello@cloudofworship.com</a
            >.
          </p>
          <button class="pill-btn" :disabled="pending">
            {{ pending ? "Joining…" : "Join the waitlist" }} <PhArrowRight />
          </button>
          <small
            >We’ll email you about Pillar access.
            <a href="/privacy-policy">Privacy policy</a></small
          >
        </form>
      </div>
    </dialog>
  </main>
</template>
<style scoped>
.pillar {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: grid;
  place-items: center;
  min-height: max(100svh, 670px);
  color: #fffaf6;
  background:
    radial-gradient(
      ellipse 56% 31% at 51% 115%,
      #ffb288 0%,
      #fa6c8b 37%,
      transparent 86%
    ),
    radial-gradient(
      ellipse 80% 46% at 48% 111%,
      #e572ff 0%,
      #6922ba 46%,
      transparent 87%
    ),
    radial-gradient(ellipse at 50% 56%, #25113e 0%, #11091e 47%, #08070d 88%);
  --dx: 0px;
  --dy: 0px;
}
header,
.glass,
.join {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
header {
  position: absolute;
  inset: 0 0 auto;
  padding: 28px 4%;
  z-index: 4;
}
header img {
  width: 166px;
  display: block;
}
.glass {
  justify-content: center;
  gap: 9px;
  border-radius: 40px;
  border: 1px solid #ffffff26;
  background: #ffffff09;
  backdrop-filter: blur(15px);
  height: 40px;
  padding: 0 16px;
  font-size: 14px;
  transition: background 0.25s;
}
.glass:hover,
.glass[aria-pressed="true"] {
  background: #ffffff22;
}
.circle {
  width: 40px;
  padding: 0;
}
section {
  position: relative;
  text-align: center;
  width: min(92%, 600px);
  margin: -4vh auto 0;
}
button {
  cursor: pointer;
  pointer-events: auto;
}

section {
  width: 100%;
  margin: 0 auto;
  padding: 76px 0 92px;
}
h1 {
  font-weight: 800;
  font-size: min(9.4vw, 11vh, 124px);
  line-height: 0.98;
  letter-spacing: 0.002em;
  margin: 26px 0 16px;
}

.intro {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.16em;
  white-space: nowrap;
}
.demo-preview {
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
  width: 1.06em;
  height: 0.65em;
  border-radius: 0.14em;
  border: 1px solid #e7c3ff80;
  background: #4d2478;
  color: white;
}
.demo-preview img {
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 42%;
  opacity: 0.78;
}
.demo-preview svg {
  position: relative;
  width: 0.21em;
  height: 0.21em;
  filter: drop-shadow(0 1px 4px #140822);
}
.demo-preview:hover img {
  opacity: 1;
}
.demo-dialog {
  width: min(88vw, 47svh);
  overflow: hidden;
  background: #10091b;
}
.demo-dialog video {
  display: block;
  width: 100%;
  aspect-ratio: 9/16;
  background: #10091b;
}
.demo-dialog .close {
  z-index: 1;
}
.tasks {
  display: grid;
  place-items: center;
  white-space: nowrap;
}
.task {
  grid-area: 1/1;
  display: flex;
  gap: 0.16em;
}
.task span {
  background: linear-gradient(160deg, #efdbff, #bd81ff);
  background-clip: text;
  color: transparent;
  padding: 0.06em 0;
}
.swap-enter-active span,
.swap-leave-active span {
  transition:
    opacity 0.28s,
    transform 0.38s,
    filter 0.3s;
  transition-delay: calc(var(--order) * 55ms);
}
.swap-enter-active span {
  transition-delay: calc(160ms + var(--order) * 70ms);
}
.swap-enter-from span,
.swap-leave-to span {
  opacity: 0;
  filter: blur(7px);
  transform: translateY(0.22em);
}
.swap-leave-to span {
  transform: translateY(-0.22em);
}
p {
  font-size: clamp(17px, 1.4vw, 21px);
  line-height: 1.52;
  color: #d2cadf;
  letter-spacing: -0.017em;
  margin: 0 auto;
  max-width: 25em;
  text-wrap: balance;
}
.join {
  margin: 34px auto 0;
  height: 56px;
  font-size: 18px;
  padding: 0 29px;
  gap: 19px;
  background-color: #9842ee;
}
dialog {
  background: #1a1226;
  color: white;
  border: 1px solid #ffffff26;
  border-radius: 26px;
  margin: auto;
  padding: 0;
  width: min(440px, 92vw);
  max-height: 92svh;
}
dialog::backdrop {
  background: #06020dcc;
  backdrop-filter: blur(10px);
}
.box {
  padding: 32px;
  text-align: center;
}
.close {
  position: absolute;
  right: 14px;
  top: 14px;
  background: #10081b99;
}
.mini {
  width: 86px;
  margin: auto;
  display: block;
}
h2 {
  font-size: 36px;
  letter-spacing: 0;
  margin: 10px 0;
  font-weight: 800;
  line-height: 1.1;
}
dialog p {
  font-size: 16px;
}
form {
  text-align: left;
  margin-top: 26px;
}
label,
small {
  display: block;
  font-size: 14px;
}
small {
  text-align: center;
  font-size: 12px;
  color: #cec3da;
  margin-top: 24px;
}
input {
  width: 100%;
  padding: 14px;
  background: #fff1;
  border: 1px solid #fff3;
  border-radius: 12px;
  margin-top: 6px;
  color: white;
  font-size: 16px;
}
dialog .pill-btn {
  width: 100%;
  margin: 20px 0 6px;
  height: 48px;
  gap: 10px;
}
dialog a {
  text-decoration: underline;
}
[role="alert"] {
  font-size: 14px;
  color: #ffbcae;
  margin-top: 12px;
}
:focus-visible {
  outline: 3px solid #dfbfff;
  outline-offset: 3px;
}

@media (max-width: 700px) {
  header {
    padding: 20px;
  }
  header img {
    width: 140px;
  }
  .pillar {
    min-height: max(100svh, 590px);
  }

  h1 {
    font-size: 10vw;
    line-height: 1.04;
  }
  .join {
    height: 50px;
    font-size: 16px;
    margin-top: 26px;
  }
  .box {
    padding: 25px 20px;
  }
}
.still * {
  animation: none !important;
  transition: none !important;
}
@media (prefers-reduced-motion: reduce) {
  .pillar * {
    animation: none !important;
    transition: none !important;
  }
}
</style>
