<script setup lang="ts">
import { computed, onUnmounted, ref, useId, watch } from 'vue'
import { jarFace } from '../logic/jar'

const props = defineProps<{ /** 0 is empty, 1 is full. */ fill: number }>()

const id = useId()
const FILL_MS = 1400
const FLOOR = 234
const BRIM = 62
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

/** What is drawn; catches up with the real level so you see the water rise. */
const level = ref(calm ? Math.min(props.fill, 1) : 0)
let frame = 0
watch(() => Math.min(props.fill, 1), target => {
  cancelAnimationFrame(frame)
  if (calm) { level.value = target; return }
  const from = level.value
  const start = performance.now()
  const step = (now: number) => {
    const t = Math.min((now - start) / FILL_MS, 1)
    level.value = from + (target - from) * (1 - (1 - t) ** 3)
    if (t < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
}, { immediate: true })
onUnmounted(() => cancelAnimationFrame(frame))

const face = computed(() => jarFace(level.value))
const surface = computed(() => FLOOR + 8 - level.value * (FLOOR + 8 - BRIM))

const mix = (a: number, b: number) => a + (b - a) * level.value
const colour = (dry: number[], fresh: number[]) => `rgb(${dry.map((c, i) => Math.round(mix(c, fresh[i]!))).join(' ')})`
const light = computed(() => colour([158, 150, 98], [169, 199, 101]))
const dark = computed(() => colour([112, 104, 62], [118, 158, 62]))

const half = computed(() => mix(21, 39))
const top = computed(() => mix(FLOOR - 104, FLOOR - 154))

/** A capsule whose sides cave in the drier it gets. */
const skin = computed(() => {
  const w = half.value
  const wrinkle = mix(5.5, 0)
  const [upper, lower] = [top.value + w, FLOOR - w]
  const points: string[] = []
  const add = (x: number, y: number) => points.push(`${x.toFixed(1)} ${y.toFixed(1)}`)
  for (let i = 0; i <= 16; i++) { const a = Math.PI + (Math.PI * i) / 16; add(110 + Math.cos(a) * w, upper + Math.sin(a) * w) }
  for (let i = 1; i < 30; i++) add(110 + w - wrinkle * Math.sin((Math.PI * 4 * i) / 30) ** 2, upper + ((lower - upper) * i) / 30)
  for (let i = 0; i <= 16; i++) { const a = (Math.PI * i) / 16; add(110 + Math.cos(a) * w, lower + Math.sin(a) * w) }
  for (let i = 29; i > 0; i--) add(110 - w + wrinkle * Math.sin((Math.PI * 4 * i) / 30 + 0.7) ** 2, upper + ((lower - upper) * i) / 30)
  return `M${points.join('L')}Z`
})
const faceY = computed(() => top.value + half.value + 14)
const wave = 'M-120 0q20 -7 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0V260H-120Z'
const BUBBLES = [[62, 200, 4, 0], [158, 214, 5, 0.9], [150, 160, 3, 1.7], [70, 140, 3.5, 2.3]] as const
</script>

<template>
  <svg class="jar" :class="face" viewBox="0 0 220 262" aria-hidden="true">
    <defs>
      <clipPath :id="`${id}-inside`"><path d="M56 48H164Q190 54 190 84V214Q190 244 160 244H60Q30 244 30 214V84Q30 54 56 48Z" /></clipPath>
      <linearGradient :id="`${id}-skin`" x1="0" y1="0" x2="1" y2="1"><stop offset="0" :stop-color="light" /><stop offset="1" :stop-color="dark" /></linearGradient>
    </defs>
    <ellipse class="shadow" cx="110" cy="250" rx="84" ry="7" />
    <path class="glass" d="M56 48H164Q190 54 190 84V214Q190 244 160 244H60Q30 244 30 214V84Q30 54 56 48Z" />
    <g :clip-path="`url(#${id}-inside)`">
      <g v-if="level > 0" :transform="`translate(0 ${surface})`"><path class="water back" :d="wave" /></g>
      <g class="body">
        <path class="stem" :d="`M110 ${top + 4}q${mix(-2, 0)} ${mix(-7, -13)} ${mix(14, 9)} ${mix(-3, -17)}`" />
        <path class="skin" :fill="`url(#${id}-skin)`" :d="skin" />
        <g class="wrinkles" :style="{ opacity: Math.max(1 - level * 1.8, 0) }">
          <path :d="`M98 ${FLOOR - 40}q12 5 22 -1M100 ${FLOOR - 26}q9 4 18 0M97 ${top + 13}q13 -5 25 1`" />
        </g>
        <g class="bumps" :style="{ opacity: level }"><ellipse cx="88" cy="194" rx="3.6" ry="4.6" /><ellipse cx="130" cy="206" rx="4" ry="5" /><ellipse cx="112" cy="186" rx="3" ry="4" /><ellipse cx="100" cy="216" rx="3.4" ry="4.2" /></g>
        <g :transform="`translate(110 ${faceY}) scale(${mix(0.8, 1.25)})`">
          <template v-if="face === 'happy' || face === 'party'"><path class="line" d="M-18 1Q-12 -7 -6 1M6 1Q12 -7 18 1" /></template>
          <template v-else>
            <circle class="ink" cx="-11" r="3.6" /><circle class="ink" cx="11" r="3.6" /><circle class="spark" cx="-9.8" cy="-1.4" r="1.2" /><circle class="spark" cx="12.2" cy="-1.4" r="1.2" />
            <path v-if="face === 'sad'" class="line" d="M-17 -6L-8 -9.5M17 -6L8 -9.5" />
          </template>
          <template v-if="face !== 'sad'"><circle class="cheek" cx="-18" cy="9" r="3.8" /><circle class="cheek" cx="18" cy="9" r="3.8" /></template>
          <path v-if="face === 'sad'" class="line" d="M-6 14Q0 8 6 14" />
          <path v-else-if="face === 'meh'" class="line" d="M-5 12H5" />
          <path v-else-if="face === 'content'" class="line" d="M-7 10Q0 17 7 10" />
          <path v-else class="grin" d="M-9 8H9Q8 19 0 19T-9 8Z" />
        </g>
      </g>
      <g v-if="level > 0" :transform="`translate(0 ${surface})`"><path class="water front" :d="wave" /></g>
      <template v-if="level > 0.4"><circle v-for="([x, y, r, delay], i) in BUBBLES" :key="i" class="bubble" :cx="x" :cy="y" :r="r" :style="{ animationDelay: `${delay}s` }" /></template>
    </g>
    <path class="glare" d="M44 92V150M44 166V174" />
    <path class="outline" d="M56 48H164Q190 54 190 84V214Q190 244 160 244H60Q30 244 30 214V84Q30 54 56 48Z" />
    <rect class="lid" x="46" y="18" width="128" height="30" rx="9" /><path class="ridge" d="M66 27V39M88 27V39M110 27V39M132 27V39M154 27V39" />
  </svg>
</template>

<style scoped>
.jar { --line: #2f4420; display: block; inline-size: 100%; block-size: auto; }
path { stroke-linecap: round; stroke-linejoin: round; }
.shadow { fill: rgb(30 50 35 / 0.1); }
.glass { fill: #f4f8f6; }
.outline { fill: none; stroke: var(--line); stroke-width: 5; }
.glare { fill: none; stroke: #fff; stroke-width: 6; opacity: 0.85; }
.lid { fill: var(--lime); stroke: var(--line); stroke-width: 5; }
.ridge { fill: none; stroke: var(--line); stroke-width: 3; opacity: 0.35; }
.water.back { fill: #a9dcec; }
.water.front { fill: #7cc6e0; opacity: 0.32; }
.skin { stroke: var(--line); stroke-width: 4.5; }
.stem { fill: none; stroke: var(--line); stroke-width: 7; }
.wrinkles path { fill: none; stroke: #5b5230; stroke-width: 2.6; }
.bumps ellipse { fill: #5f8433; }
.ink { fill: #1f2d16; }
.spark { fill: #fff; }
.line { fill: none; stroke: #1f2d16; stroke-width: 2.8; }
.grin { fill: #7c2f26; stroke: #1f2d16; stroke-width: 2.4; }
.cheek { fill: #e9a27c; opacity: 0.85; }
.bubble { fill: #fff; opacity: 0.75; }
@media (prefers-reduced-motion: no-preference) {
  .water { animation: wave 5s linear infinite; }
  .water.back { animation-duration: 7s; animation-direction: reverse; }
  .happy .body, .party .body { animation: bob 2.6s ease-in-out infinite alternate; }
  .bubble { animation: rise 3s ease-in infinite both; }
}
@keyframes wave { to { transform: translateX(80px); } }
@keyframes bob { to { transform: translateY(-9px); } }
@keyframes rise { from { transform: none; opacity: 0; } 25% { opacity: 0.8; } to { transform: translateY(-70px); opacity: 0; } }
</style>
