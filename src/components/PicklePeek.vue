<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import PickleHead from '../figure/PickleHead.vue'
import { heroVisible, reaction } from '../store'

const SHOW_MS = 2600
const box = ref<HTMLElement | null>(null)
let timer = 0
onMounted(() => {
  // The top layer keeps it above open sheets.
  if (!heroVisible.value) box.value?.showPopover?.()
  timer = window.setTimeout(() => { reaction.value = null }, SHOW_MS)
})
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <div v-if="reaction" ref="box" class="peek" popover="manual" role="status">
    <p>{{ reaction.text }}</p>
    <PickleHead class="pickle" :mood="reaction.mood" />
  </div>
</template>

<style scoped>
.peek {
  position: fixed; inset: auto 0 calc(var(--tabs) + var(--safe-bottom) - 8px); margin: 0 auto; padding: 12px 20px 0;
  inline-size: 100%; max-inline-size: 480px; block-size: 150px; border: 0; background: none; color: var(--ink);
  align-items: flex-start; justify-content: flex-end; gap: 10px; overflow: hidden; pointer-events: none;
}
.peek:popover-open { display: flex; }
p { margin-block-start: 26px; padding: 10px 16px; border-radius: 20px 20px 4px 20px; background: var(--ink); color: #fff; font-weight: 600; }
.pickle { inline-size: 124px; flex: none; }
@media (prefers-reduced-motion: no-preference) {
  .pickle { animation: pop 2.6s cubic-bezier(0.3, 1.4, 0.5, 1) both; }
  p { animation: fade 2.6s both; }
}
@keyframes pop { 0%, 100% { transform: translateY(150px); } 14%, 88% { transform: none; } }
@keyframes fade { 0%, 8%, 100% { opacity: 0; } 18%, 88% { opacity: 1; } }
</style>
