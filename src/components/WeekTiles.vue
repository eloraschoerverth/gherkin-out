<script setup lang="ts">
import { computed } from 'vue'
import { minutesOn } from '../logic/training'
import { data, thisWeek, today, weekStatus } from '../store'

const emit = defineEmits<{ setup: [] }>()

const segments = computed(() => Math.max(weekStatus.value.sessionGoal ?? 0, weekStatus.value.sessions))
const minutes = computed(() => thisWeek.value.map(day => ({ day, value: minutesOn(data.workouts, day) })))
const longest = computed(() => Math.max(45, ...minutes.value.map(m => m.value)))
</script>

<template>
  <div class="pair">
    <section class="card tile">
      <h2>Weights</h2>
      <p class="numeric"><strong>{{ weekStatus.sessions }}</strong> <span v-if="weekStatus.sessionGoal" class="muted">of {{ weekStatus.sessionGoal }}</span></p>
      <button v-if="!weekStatus.sessionGoal" type="button" class="link" @click="emit('setup')">Set a goal</button>
      <div v-else class="segments" aria-hidden="true"><span v-for="n in segments" :key="n" :class="{ on: n <= weekStatus.sessions }" /></div>
    </section>
    <section class="card tile">
      <h2>Minutes</h2>
      <p class="numeric"><strong>{{ weekStatus.minutes }}</strong> <span v-if="weekStatus.minuteGoal" class="muted">of {{ weekStatus.minuteGoal }}</span></p>
      <button v-if="!weekStatus.minuteGoal" type="button" class="link" @click="emit('setup')">Set a goal</button>
      <div v-else class="mini" aria-hidden="true"><span v-for="m in minutes" :key="m.day" :class="{ on: m.value, now: m.day === today }" :style="{ blockSize: `${Math.max((m.value / longest) * 32, 4)}px` }" /></div>
    </section>
  </div>
</template>

<style scoped>
.tile { display: grid; gap: 6px; align-content: start; }
.link { justify-self: start; padding: 0; }
h2 { font-size: 0.9375rem; font-weight: 550; color: var(--muted); letter-spacing: 0; }
strong { font-size: 2.25rem; line-height: 1; font-weight: 650; letter-spacing: -0.04em; }
.segments, .mini { block-size: 32px; margin-block-start: 6px; display: flex; gap: 5px; align-items: end; }
.segments span { flex: 1; block-size: 12px; border-radius: 6px; background: var(--sunken); }
.mini span { flex: 1; border-radius: 4px; background: var(--sunken); }
.segments .on, .mini .on { background: var(--accent); }
</style>
