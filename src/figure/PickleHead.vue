<script setup lang="ts">
import { useId } from 'vue'
import type { Mood } from '../logic/mood'

defineProps<{ mood: Mood }>()
const skinId = useId()
/** Position and size, kept away from the face. */
const BUMPS = [[56, 150, 7], [146, 158, 6], [84, 196, 6], [126, 208, 7], [62, 226, 6], [150, 216, 5]] as const
</script>

<template>
  <svg class="head" :class="mood" viewBox="0 0 200 240" aria-hidden="true">
    <defs>
      <linearGradient :id="skinId" gradientUnits="userSpaceOnUse" x1="40" y1="20" x2="170" y2="240">
        <stop offset="0" stop-color="#a9c765" /><stop offset="1" stop-color="#7ba044" />
      </linearGradient>
    </defs>
    <path class="stem" d="M100 34Q98 14 116 8" />
    <path class="skin" :fill="`url(#${skinId})`" d="M36 260V94a64 64 0 0 1 128 0V260Z" />
    <path class="shine" d="M52 120V96Q52 74 66 60" />
    <ellipse v-for="([x, y, r], i) in BUMPS" :key="i" class="bump" :cx="x" :cy="y" :rx="r" :ry="r * 1.25" />
    <path class="band" d="M38 78Q100 56 162 78V96Q100 74 38 96Z" />

    <g class="face">
      <g v-if="mood === 'cool'">
        <path class="glasses" d="M50 108H150L145 128Q142 138 130 138H120Q110 138 107 126L105 118H95L93 126Q90 138 80 138H70Q58 138 55 128Z" />
        <path class="glint" d="M66 114l-5 12M122 114l-5 12" />
      </g>
      <template v-else-if="mood === 'awake' || mood === 'focused'">
        <g class="eyes">
          <ellipse class="ink" cx="76" cy="120" rx="9" ry="11" /><ellipse class="ink" cx="124" cy="120" rx="9" ry="11" />
          <circle class="light" cx="79" cy="115" r="3.4" /><circle class="light" cx="127" cy="115" r="3.4" />
        </g>
        <path v-if="mood === 'focused'" class="line" d="M62 104L86 110M138 104L114 110" />
      </template>
      <template v-else-if="mood === 'wink'">
        <ellipse class="ink" cx="76" cy="120" rx="9" ry="11" /><circle class="light" cx="79" cy="115" r="3.4" />
        <path class="line" d="M113 122Q124 112 135 122" />
      </template>
      <path v-else-if="mood === 'sleepy'" class="line" d="M65 120Q76 129 87 120M113 120Q124 129 135 120" />
      <path v-else class="line" d="M65 124Q76 109 87 124M113 124Q124 109 135 124" />

      <template v-if="mood !== 'cool'"><circle class="cheek" cx="60" cy="140" r="8" /><circle class="cheek" cx="140" cy="140" r="8" /></template>

      <path v-if="mood === 'proud'" class="grin" d="M80 140H120Q118 164 100 164T80 140Z" />
      <g v-else-if="mood === 'munch'">
        <ellipse class="grin chew" cx="100" cy="150" rx="13" ry="10" />
        <circle v-for="([x, y], i) in [[70, 162], [130, 160], [118, 172]]" :key="i" class="crumb" :cx="x" :cy="y" r="3" />
      </g>
      <path v-else-if="mood === 'focused'" class="line" d="M88 150H112" />
      <ellipse v-else-if="mood === 'sleepy'" class="grin" cx="100" cy="150" rx="6" ry="7" />
      <path v-else-if="mood === 'cool'" class="line" d="M84 152Q104 164 120 148" />
      <path v-else class="line" d="M84 144Q100 162 116 144" />
    </g>

    <path v-if="mood === 'focused' || mood === 'proud'" class="sweat" d="M172 72Q184 90 172 96Q160 90 172 72Z" />
    <g v-if="mood === 'sleepy'" class="zzz"><path d="M168 60h14l-14 16h14" /><path d="M182 28h10l-10 12h10" /></g>
  </svg>
</template>

<style scoped>
.head { --line: #2f4420; --face: #1f2d16; display: block; inline-size: 100%; block-size: auto; overflow: visible; }
path { stroke-linecap: round; stroke-linejoin: round; }
.skin { stroke: var(--line); stroke-width: 6; }
.shine { fill: none; stroke: #cfe39a; stroke-width: 7; opacity: 0.7; }
.stem { fill: none; stroke: var(--line); stroke-width: 11; }
.bump { fill: #5f8433; }
.band { fill: #fffdf6; stroke: var(--line); stroke-width: 4; }
.ink, .glasses { fill: var(--face); }
.light { fill: #fff; }
.glint { fill: none; stroke: #fff; stroke-width: 4; opacity: 0.6; }
.line, .zzz { fill: none; stroke: var(--face); stroke-width: 5.5; }
.zzz { stroke-width: 4.5; }
.cheek { fill: #e9a27c; opacity: 0.85; }
.grin { fill: #7c2f26; stroke: var(--face); stroke-width: 4.5; }
.crumb { fill: #e0a63f; }
.sweat { fill: #8fd0ee; stroke: var(--line); stroke-width: 3.5; }
.eyes, .chew { transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: no-preference) {
  .face { animation: look 0.35s cubic-bezier(0.3, 1.6, 0.5, 1); }
  .eyes { animation: blink 4.2s infinite; }
  .chew { animation: chew 0.42s ease-in-out infinite alternate; }
  .crumb { animation: drop 0.84s ease-in infinite; }
  .sweat { animation: drop 1.8s ease-in infinite; }
  .zzz path { animation: float 2.4s ease-in-out infinite alternate; }
}
@keyframes look { from { transform: translateY(8px); } }
@keyframes blink { 0%, 94%, 100% { transform: none; } 97% { transform: scaleY(0.1); } }
@keyframes chew { to { transform: scale(1.15, 0.35); } }
@keyframes drop { from { opacity: 1; } to { transform: translateY(16px); opacity: 0; } }
@keyframes float { to { transform: translateY(-6px); } }
</style>
