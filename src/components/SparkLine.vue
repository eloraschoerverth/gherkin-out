<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ values: number[]; label: string }>()

const WIDTH = 96
const HEIGHT = 32
const EDGE = 5

const dots = computed(() => {
  const low = Math.min(...props.values)
  const span = Math.max(...props.values) - low
  const step = (WIDTH - EDGE * 2) / Math.max(props.values.length - 1, 1)
  return props.values.map((value, i) => ({
    x: EDGE + i * step,
    y: span === 0 ? HEIGHT / 2 : HEIGHT - EDGE - ((value - low) / span) * (HEIGHT - EDGE * 2),
  }))
})
</script>

<template>
  <svg :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" :width="WIDTH" :height="HEIGHT" role="img" :aria-label="label">
    <polyline :points="dots.map(d => `${d.x},${d.y}`).join(' ')" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
    <circle v-if="dots.length" :cx="dots.at(-1)!.x" :cy="dots.at(-1)!.y" r="4" fill="var(--accent)" stroke="var(--surface)" stroke-width="2" />
  </svg>
</template>
