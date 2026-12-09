<template>
  <teleport to="body">
    <transition name="loadingFade">
      <div v-if="visible" class="loadingPage" role="status" aria-label="正在加载项目">
        <p class="loadingText">正在加载…</p>
      </div>
    </transition>
  </teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";

const props = defineProps<{ active: boolean }>();
const visible = defineModel<boolean>("visible", { default: false });
const drawn = defineModel<boolean>("drawn", { default: false });

const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const reducedMotion = ref(motionPreference.matches);
// ACT: 原先是等 Logo 描边动画结束才算绘制完成，现在改用最短展示时长，保证「打开项目」前不闪烁。
const minimumDrawDelay = 600;
let drawnTimer: ReturnType<typeof setTimeout> | undefined;

function clearDrawnTimer() {
  if (drawnTimer) clearTimeout(drawnTimer);
  drawnTimer = undefined;
}

function updateMotionPreference(event: MediaQueryListEvent) {
  reducedMotion.value = event.matches;
}
motionPreference.addEventListener("change", updateMotionPreference);
onBeforeUnmount(() => {
  clearDrawnTimer();
  motionPreference.removeEventListener("change", updateMotionPreference);
});

watch([() => props.active, reducedMotion], ([active, reduced]) => {
  clearDrawnTimer();
  if (active) {
    visible.value = true;
    drawn.value = false;
    if (reduced) drawn.value = true;
    else drawnTimer = setTimeout(() => { drawn.value = true; }, minimumDrawDelay);
    return;
  }
  if (!visible.value) return;
  drawn.value = true;
  visible.value = false;
}, { immediate: true });
</script>

<style lang="scss" scoped>
.loadingPage {
  position: fixed;
  inset: 0;
  z-index: 1100;
  background: var(--el-bg-color);

  // 网格单独成层，用 transform 从中心缩小入场，不逐帧重绘背景尺寸。
  &::before {
    content: "";
    position: absolute;
    inset: 0;
    background-image: radial-gradient(var(--el-border-color) 1px, transparent 1px);
    background-position: center;
    background-size: 20px 20px;
    animation: gridZoom 1.2s cubic-bezier(0.33, 1, 0.68, 1) both;

    @media (prefers-reduced-motion: reduce) { animation: none; }
  }

  .loadingText {
    position: absolute;
    top: 50dvh;
    left: 50vw;
    margin: 0;
    transform: translate(-50%, -50%);
    color: var(--el-text-color-secondary);
    font-size: 14px;
    letter-spacing: 0.08em;
    animation: textPulse 1.4s ease-in-out infinite;

    @media (prefers-reduced-motion: reduce) { animation: none; }
  }
}

.loadingFade-leave-active { transition: opacity 0.25s ease; }
.loadingFade-leave-to { opacity: 0; }

@keyframes gridZoom {
  from { opacity: 0; transform: scale(1.2); }
  to { opacity: 1; transform: scale(1); }
}

@keyframes textPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
}
</style>
