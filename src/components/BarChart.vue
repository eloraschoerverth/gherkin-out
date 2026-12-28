<script setup lang="ts">
import { computed } from 'vue'
import { formatDay } from '../logic/dates'
import { formatNumber } from '../logic/numbers'
import type { Day } from '../types'

const props = defineProps<{ bars: { day: Day; value: number }[]; unit: string; today: Day; goal?: number | null }>()

const HEIGHT = 104
const top = computed(() => Math.max(props.goal ?? 0, ...props.bars.map(b => b.value), 1) * 1.05)
const pixels = (value: number) => (value / top.value) * HEIGHT
</script>

<template>
  <div class="chart">
    <p v-if="goal" class="legend numeric">Goal {{ goal }} {{ unit }}</p>
    <div v-if="goal" class="goal" :style="{ insetBlockEnd: `${pixels(goal) + 24}px` }" />
    <ol>
      <li v-for="bar in bars" :key="bar.day" :class="{ today: bar.day === today, empty: !bar.value, reached: goal && bar.value >= goal }">
        <span class="value numeric">{{ bar.value ? formatNumber(bar.value) : '' }}</span>
        <span class="bar" :style="{ blockSize: `${pixels(bar.value)}px` }" />
        <span class="day"><span aria-hidden="true">{{ formatDay(bar.day, { weekday: 'narrow' }) }}</span>
          <span class="visually-hidden">{{ formatDay(bar.day, { weekday: 'long' }) }}: {{ formatNumber(bar.value) }} {{ unit }}</span></span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.chart { position: relative; }
ol { display: grid; grid-template-columns: repeat(7, 1fr); gap: 8px; block-size: 144px; }
li { display: grid; grid-template-rows: 1fr auto 24px; text-align: center; font-size: 0.75rem; color: var(--muted); }
.value { position: relative; z-index: 1; place-self: end center; padding: 0 3px 1px; margin-block-end: 2px; border-radius: 4px; background: var(--surface); line-height: 1.2; }
.bar { min-block-size: 3px; max-inline-size: 34px; inline-size: 100%; justify-self: center; border-radius: 6px 6px 2px 2px; background: var(--bar-soft); transition: block-size 0.3s; }
.reached .bar { background: var(--accent); }
.day { align-self: end; }
.today { color: var(--ink); font-weight: 650; }
.empty .bar { background: var(--sunken); }
.goal { position: absolute; inset-inline: 0; border-block-start: 1.5px dashed var(--ink); pointer-events: none; }
.legend { display: flex; align-items: center; justify-content: flex-end; gap: 6px; font-size: 0.75rem; color: var(--muted); }
.legend::before { content: ''; inline-size: 18px; border-block-start: 1.5px dashed var(--ink); }
</style>
