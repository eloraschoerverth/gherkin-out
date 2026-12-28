<script setup lang="ts">
import { computed } from 'vue'
import { WORKOUTS } from '../data/labels'
import { data, thisWeek, weekStatus } from '../store'
import type { WorkoutType } from '../types'

const emit = defineEmits<{ setup: [] }>()

/** Longest first; each type is one piece of the bar. */
const parts = computed(() => {
  const sums = new Map<WorkoutType, number>()
  for (const w of data.workouts) if (thisWeek.value.includes(w.day)) sums.set(w.type, (sums.get(w.type) ?? 0) + w.minutes)
  return [...sums].map(([type, minutes]) => ({ type, minutes })).sort((a, b) => b.minutes - a.minutes)
})
/** The bar is full at the goal, or at the total once that is beyond it. */
const full = computed(() => Math.max(weekStatus.value.minuteGoal ?? 0, weekStatus.value.minutes, 1))
</script>

<template>
  <section class="card stack">
    <div class="between">
      <h2>Minutes this week</h2>
      <button v-if="!weekStatus.minuteGoal" type="button" class="link" @click="emit('setup')">Set a goal</button>
    </div>
    <p class="numeric total"><strong>{{ weekStatus.minutes }}</strong> <span class="muted">{{ weekStatus.minuteGoal ? `of ${weekStatus.minuteGoal} min` : 'min' }}</span></p>
    <div class="bar" aria-hidden="true"><span v-for="p in parts" :key="p.type" :style="{ inlineSize: `${(p.minutes / full) * 100}%` }" /></div>
    <p v-if="parts.length" class="small muted numeric">{{ parts.map(p => `${WORKOUTS[p.type]} ${p.minutes}`).join(' · ') }}</p>
  </section>
</template>

<style scoped>
.total strong { font-size: 2.25rem; line-height: 1; font-weight: 650; letter-spacing: -0.04em; }
.bar { display: flex; block-size: 18px; border-radius: 9px; background: var(--sunken); overflow: hidden; }
.bar span { background: var(--accent); box-shadow: inset -2px 0 var(--surface); transition: inline-size 0.3s; }
</style>
