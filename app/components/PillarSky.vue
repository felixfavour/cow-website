<template><canvas ref="sky" aria-hidden="true" /></template>
<script setup>
import { onMounted, onUnmounted, ref, watch } from "vue"
const props = defineProps({ paused: Boolean })
const sky = ref()
let dispose
onMounted(() => {
  const canvas = sky.value,
    ctx = canvas.getContext("2d")
  if (!ctx) return
  let w,
    h,
    frame,
    time = 0,
    last = 0,
    x = 0.5,
    y = 0.5,
    tx = x,
    ty = y
  const stars = Array.from({ length: 440 }, () => [
    Math.random(),
    Math.random(),
    Math.random(),
    Math.random() * 6.28,
  ])
  const { sin, cos, PI } = Math
  function draw(now) {
    if (!props.paused) {
      frame = requestAnimationFrame(draw)
      if (now - last < 32) return
      time += Math.min(now - last, 60) * 0.001
      last = now
      x += (tx - x) * 0.075
      y += (ty - y) * 0.075
    }
    ctx.clearRect(0, 0, w, h)
    for (const [a, b, r, p] of stars) {
      const u = a * w + (x - 0.5) * r * 38 + sin(time * 0.3 + p) * 6,
        v = b * h + (y - 0.5) * r * 38 + cos(time * 0.4 + p) * 6
      ctx.fillStyle =
        "rgba(237,214,255," + (0.17 + r * 0.45 + 0.16 * sin(time + p)) + ")"
      ctx.beginPath()
      ctx.arc(u, v, 0.25 + r * 0.85, 0, 2 * PI)
      ctx.fill()
      if (r > 0.976) {
        const s = 3 + sin(time + p) * 1.6
        ctx.beginPath()
        ctx.moveTo(u - s, v)
        ctx.quadraticCurveTo(u, v, u, v - s * 1.6)
        ctx.quadraticCurveTo(u, v, u + s, v)
        ctx.quadraticCurveTo(u, v, u, v + s * 1.6)
        ctx.quadraticCurveTo(u, v, u - s, v)
        ctx.fill()
      }
    }
  }
  function reset() {
    cancelAnimationFrame(frame)
    w = canvas.clientWidth
    h = canvas.clientHeight
    const scale = Math.min(devicePixelRatio, 1.5)
    canvas.width = w * scale
    canvas.height = h * scale
    ctx.scale(scale, scale)
    draw(performance.now())
  }
  function move(e) {
    tx = e.clientX / w
    ty = e.clientY / h
  }
  const observer = new ResizeObserver(reset)
  observer.observe(canvas)
  window.addEventListener("pointermove", move)
  const stop = watch(() => props.paused, reset)
  dispose = () => {
    stop()
    observer.disconnect()
    cancelAnimationFrame(frame)
    window.removeEventListener("pointermove", move)
  }
})
onUnmounted(() => dispose?.())
</script>
<style scoped>
canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
