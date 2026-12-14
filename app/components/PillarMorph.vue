<script setup>
import { ref, watch, onMounted, onUnmounted } from "vue"
const props = defineProps({ paused: Boolean })
const names = ["Pillar", "Microphone", "Bible", "Projection screen"]
const index = ref(0),
  body = ref()
/* Shared outline, clockwise from the crown. Matching Bézier handles let
   the column unfold into pages and then straighten into a screen. */
const shapes = [
  "M160 96 C180 96 199 96 219 96 C221 137 225 208 227 249 C228 257 215 260 198 260 C184 260 172 260 160 260 C148 260 136 260 122 260 C105 260 92 257 93 249 C95 208 99 137 101 96 C121 96 140 96 160 96 Z",
  "M160 25 C193 25 219 50 219 84 C219 109 219 132 219 155 C219 171 214 184 203 195 C191 207 178 213 160 213 C142 213 129 207 117 195 C106 184 101 171 101 155 C101 132 101 109 101 84 C101 50 127 25 160 25 Z",
  "M160 94 C194 58 257 52 296 72 C296 126 296 185 296 239 C286 235 266 230 247 230 C203 229 178 242 160 256 C142 242 117 229 73 230 C54 230 34 235 24 239 C24 185 24 126 24 72 C63 52 126 58 160 94 Z",
  "M160 63 C204 63 244 63 289 63 C289 114 289 174 289 221 C289 228 285 232 277 232 C239 232 198 232 160 232 C122 232 81 232 43 232 C35 232 31 228 31 221 C31 174 31 114 31 63 C76 63 116 63 160 63 Z",
]
const points = shapes.map((d) => d.match(/\d+/g).map(Number))
let interval,
  frame,
  current = points[0]
function next() {
  clearInterval(interval)
  cancelAnimationFrame(frame)
  index.value = (index.value + 1) % names.length
  const target = points[index.value],
    start = current,
    at = performance.now()
  function render(now) {
    const t = props.paused ? 1 : Math.min(1, (now - at) / 740)
    const ease = t * t * (3 - 2 * t)
    current = start.map((n, i) => n + (target[i] - n) * ease)
    let i = 0
    body.value.setAttribute(
      "d",
      shapes[0].replace(/\d+/g, () => current[i++].toFixed(2)),
    )
    if (t < 1) frame = requestAnimationFrame(render)
  }
  render(at)
  schedule()
}
function schedule() {
  clearInterval(interval)
  if (!props.paused) interval = setInterval(next, 3700)
}
onMounted(schedule)
watch(() => props.paused, schedule)
onUnmounted(() => {
  clearInterval(interval)
  cancelAnimationFrame(frame)
})
</script>
<template>
  <button
    class="morph"
    :class="['form' + index, { paused }]"
    :aria-label="names[index] + '. Show ' + names[(index + 1) % 4]"
    @click="next"
  >
    <svg viewBox="0 0 320 320" aria-hidden="true">
      <g
        class="mic detail"
        fill="none"
        stroke="url(#violet)"
        stroke-width="16"
        stroke-linecap="round"
      >
        <path d="M76 121 V153 A84 84 0 0 0 244 153 V121 M160 237V286" />
      </g>
      <g class="book detail">
        <path
          fill="#7743b6"
          stroke="#a673e4"
          stroke-width="7"
          stroke-linejoin="round"
          d="M12 85Q92 59 160 108Q228 59 308 85V254Q233 235 160 269Q87 235 12 254Z"
        />
      </g>
      <g
        class="screen detail"
        stroke="#b588e5"
        stroke-width="11"
        stroke-linecap="round"
      >
        <path d="M160 222V268M112 294L160 260L208 294" fill="none" />
      </g>
      <defs>
        <linearGradient
          id="violet"
          x1=".15"
          y1="0"
          x2=".8"
          y2="1"
          gradientUnits="objectBoundingBox"
        >
          <stop stop-color="#d8b3f8" />
          <stop offset=".49" stop-color="#a374d6" />
          <stop offset="1" stop-color="#7445ab" />
        </linearGradient>
        <linearGradient id="clay" x2="1" y2=".35">
          <stop stop-color="#ad80d5" />
          <stop offset=".45" stop-color="#e4c9fa" />
          <stop offset=".74" stop-color="#d5aef2" />
          <stop offset="1" stop-color="#a779d1" />
        </linearGradient>
        <linearGradient id="flute" x2="1" y2=".1">
          <stop stop-color="#9367bd" stop-opacity=".55" />
          <stop offset="1" stop-color="#b98cdd" stop-opacity=".25" />
        </linearGradient>
      </defs>

      <g class="arms">
        <path
          class="resting-arm"
          fill="url(#violet)"
          d="M109 169c-17 2-31 19-35 40-4 22 13 29 26 18 7-6 12-16 20-28z"
        />
        <g class="raised-arm">
          <path
            fill="url(#clay)"
            d="M201 172c10-5 15-16 17-25 2-8 9-13 16-8 3-6 11-7 17-3 12 7 11 21 6 31-7 13-24 22-47 29z"
          />
          <path
            fill="none"
            stroke="#f0d7ff"
            stroke-linecap="round"
            stroke-opacity=".45"
            stroke-width="2"
            d="M240 139c6-2 13 5 14 11"
          />
        </g>
      </g>
      <g class="base">
        <path
          fill="url(#violet)"
          d="M91 262h137c14 0 22 11 26 21l3 8c3 11-5 16-17 16H80c-12 0-20-5-17-16l3-8c4-10 12-21 25-21z"
        />
        <path
          fill="url(#violet)"
          d="M99 248h122c12 0 20 8 23 20 2 7-2 11-10 12H87c-8-1-12-5-10-12 3-12 11-20 22-20z"
        />
      </g>
      <path ref="body" fill="url(#clay)" :d="shapes[0]" />
      <g class="flutes">
        <g fill="url(#flute)">
          <path d="M102 114q4-8 8 0l-5 130q-5 7-8 0z" />
          <path d="M120 113c1-13 19-13 19 0l-1 129c0 13-22 13-21 0z" />
          <path d="M150 108c0-14 21-14 21 0v138c0 14-21 14-21 0z" />
          <path d="M181 113c0-13 18-13 19 0l4 129c1 13-21 13-21 0z" />
          <path d="M209 114q4-8 8 0l6 130q-3 7-8 0z" />
        </g>
      </g>
      <g class="cap">
        <path
          fill="url(#clay)"
          d="M86 85h148l-6 17c-2 6-8 10-17 11-31 4-71 4-102 0-9-1-15-5-17-11z"
        />
        <path
          fill="url(#violet)"
          d="M71 67h177l-5 15c-3 9-11 13-23 14-33 4-87 4-120 0-12-1-20-5-23-14z"
        />
        <path
          fill="url(#clay)"
          d="M57 46h206l-9 22c-4 10-13 14-27 14H93c-14 0-23-4-27-14z"
        />
        <path
          fill="url(#violet)"
          d="M76 22c38-5 130-5 168 0 19 3 29 13 29 27 0 12-11 17-24 17H71c-13 0-24-5-24-17 0-14 10-24 29-27z"
        />
        <path
          fill="none"
          stroke="#f0dbff"
          stroke-linecap="round"
          stroke-opacity=".35"
          stroke-width="2"
          d="M67 31c23-9 139-11 181-3"
        />
        <path
          fill="#6a3d99"
          fill-opacity=".4"
          d="M146 53a15 15 0 0 1 29 0 12 12 0 0 1 1 24h-30a12 12 0 0 1 0-24z"
        />
        <path
          fill="#fff"
          d="M146 50a15 15 0 0 1 29 0 12 12 0 0 1 1 24h-30a12 12 0 0 1 0-24z"
        />
      </g>
      <g
        class="mic detail"
        stroke="#74459f"
        stroke-width="9"
        stroke-linecap="round"
      >
        <path
          v-for="n in 3"
          :key="n"
          :d="'M109 ' + (59 + n * 19) + 'h25 M186 ' + (59 + n * 19) + 'h25'"
        />
        <g stroke="#e6bbff">
          <path
            v-for="n in 3"
            :key="n"
            class="bar"
            :style="{ animationDelay: n * -0.26 + 's' }"
            :d="'M' + (12 + n * 15) + ' 135v33 M' + (308 - n * 15) + ' 135v33'"
          />
        </g>
      </g>
      <g class="book detail">
        <path d="M160 95V253" stroke="#9265ba" stroke-width="4" />
        <path d="M229 63L251 63V145L240 133L229 145Z" fill="#8941ce" />
        <path
          d="M90 108V177M66 131H114"
          stroke="#fff8ff"
          stroke-width="14"
          stroke-linecap="round"
        />
        <path
          d="M53 201Q92 194 130 210M188 210Q225 194 269 201"
          fill="none"
          stroke="#9661c3"
          stroke-width="6"
          stroke-linecap="round"
        />
      </g>
      <g class="screen detail">
        <rect x="43" y="80" width="234" height="139" rx="8" fill="#381764" />
        <circle cx="216" cy="123" r="24" fill="#ffcc96" />
        <path
          d="M43 195L98 128L174 211L221 159L277 211V219H43"
          fill="url(#violet)"
        />
        <path d="M43 181L115 213L150 178L198 219H43" fill="#753abd" />
        <path
          d="M64 104H145M64 119H116"
          stroke="white"
          stroke-width="7"
          stroke-linecap="round"
        />
      </g>
      <g class="face">
        <g class="eyes">
          <g class="eye-art">
            <g fill="#46224f">
              <ellipse cx="132" cy="155" rx="8" ry="11" />
              <ellipse cx="189" cy="155" rx="8" ry="11" />
            </g>
            <g fill="#f8e7ff">
              <circle cx="135" cy="151" r="2.4" />
              <circle cx="192" cy="151" r="2.4" />
            </g>
          </g>
        </g>
        <path
          fill="none"
          stroke="#512957"
          stroke-linecap="round"
          stroke-width="4.5"
          d="M150 168c5 8 15 8 21 0"
        />
      </g>
    </svg>
  </button>
</template>
<style scoped>
.morph {
  display: block;
  width: clamp(138px, 22svh, 214px);
  margin: auto;
  cursor: pointer;
  filter: drop-shadow(0 0 32px #ae68ff55);
  animation: drift 4s ease-in-out infinite;
}
svg {
  display: block;
  width: 100%;
  overflow: visible;
  transition: transform 0.4s;
}
.morph:hover svg {
  transform: scale(1.08) rotate(-5deg);
}
.morph:active svg {
  transform: scale(0.94);
}
.cap,
.base,
.flutes,
.arms,
.face,
.detail {
  transform-origin: 160px 160px;
  transition:
    transform 0.74s cubic-bezier(0.45, 0, 0.25, 1),
    opacity 0.42s;
}
.detail {
  opacity: 0;
  transform: scale(0.4);
}
.form1 .mic,
.form2 .book,
.form3 .screen {
  opacity: 1;
  transform: scale(1);
  transition-delay: 0.18s;
}
.morph:not(.form0) :is(.arms, .flutes),
.form2 :is(.base, .cap),
.form1 .cap,
.form3 .face {
  opacity: 0;
  transform: scale(0.2);
}
.form1 .base {
  transform: translateY(62px) scale(0.72, 0.54);
}
.form2 .face {
  transform: translate(62px, 5px) scale(0.8);
}
.form3 .cap {
  transform: translateY(-66px) scale(1.3, 0.36);
}
.form3 .base {
  transform: translateY(30px) scale(1.46, 0.34);
}
.eye-art {
  transform-origin: 160px 155px;
  animation: blink 3.4s infinite;
}
.form0 .raised-arm {
  transform-origin: 211px 181px;
  animation: wave 1.6s ease-in-out;
}
.bar {
  transform-origin: 160px 150px;
  animation: beat 0.68s infinite alternate;
}
@keyframes drift {
  50% {
    translate: 0 -9px;
  }
}
@keyframes blink {
  0%,
  90%,
  96%,
  100% {
    transform: scaleY(1);
  }
  93% {
    transform: scaleY(0.05);
  }
}
@keyframes wave {
  25%,
  65% {
    transform: rotate(19deg);
  }
  45%,
  85% {
    transform: rotate(-12deg);
  }
}
@keyframes beat {
  from {
    transform: scaleY(0.3);
  }
  to {
    transform: scaleY(2.1);
  }
}
.paused,
.paused * {
  animation-play-state: paused;
  transition: none;
}
@media (prefers-reduced-motion: reduce) {
  .morph,
  .morph * {
    animation: none;
    transition: none;
  }
}
</style>
