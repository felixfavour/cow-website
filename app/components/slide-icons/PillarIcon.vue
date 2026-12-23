<template>
  <!-- Pillar's face, cropped the way PillarAvatar.vue does it in the app. -->
  <span class="pillar"><span><img src="/images/pillar-mascot.webp" alt="" draggable="false" /></span></span>
</template>

<style scoped>
.pillar {
  position: relative;
  flex: none;
  width: 20px;
  height: 20px;
  margin: -2px 0 -2px -3px;
  border: 1.5px solid transparent;
  border-radius: 9999px;
  background:
    linear-gradient(#f4eafe, #f4eafe) padding-box,
    linear-gradient(135deg, #8a41c9, #d8b4fe) border-box;
}
.pillar span {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 9999px;
}
.pillar img {
  position: absolute;
  left: 50%;
  top: 50%;
  max-width: none;
  width: 189%;
  height: 189%;
  transform: translate(-50%, -31.25%);
}
button .pillar {
  width: 28px;
  height: 28px;
  margin: 0 0 0 -4px;
}
</style>
