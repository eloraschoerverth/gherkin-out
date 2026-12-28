<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ value: number; goal: number; label: string }>()
const RADIUS = 27
const LENGTH = 2 * Math.PI * RADIUS
const share = computed(() => (props.goal > 0 ? Math.min(props.value / props.goal, 1) : 0))
</script>

<template>
  <div class="ring">
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <circle class="track" cx="32" cy="32" :r="RADIUS" />
      <circle v-if="share > 0" class="arc" cx="32" cy="32" :r="RADIUS" :stroke-dasharray="`${LENGTH * share} ${LENGTH}`" />
    </svg>
    <p class="numeric"><strong>{{ value }}</strong><span class="goal"><span class="visually-hidden">of </span><span aria-hidden="true">/</span>{{ goal }}</span></p>
    <p class="label">{{ label }}</p>
  </div>
</template>

<style scoped>
.ring { display: grid; justify-items: center; grid-template-areas: 'ring' 'label'; gap: 6px; text-align: center; }
svg { grid-area: ring; inline-size: 84px; transform: rotate(-90deg); }
circle { fill: none; stroke-width: 6; }
.track { stroke: rgb(255 255 255 / 0.16); }
.arc { stroke: var(--lime); stroke-linecap: round; transition: stroke-dasharray 0.5s; }
.numeric { grid-area: ring; align-self: center; display: grid; line-height: 1.05; }
strong { font: 500 1.5rem/1 var(--title); }
.goal { font-size: 0.75rem; opacity: 0.8; }
.label { grid-area: label; font-size: 0.8125rem; }
</style>
