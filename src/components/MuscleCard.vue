<script setup lang="ts">
import { computed } from 'vue'
import { MUSCLES } from '../data/labels'
import { trend } from '../logic/training'
import { allExercises, history, muscleStatus, thisWeek } from '../store'
import AppIcon from './AppIcon.vue'

const emit = defineEmits<{ open: [] }>()

const muscles = computed(() => muscleStatus(thisWeek.value))
const strongest = computed(() => allExercises.value
  .map(exercise => ({ name: exercise.name, change: trend(history(exercise.id)) ?? 0 }))
  .filter(e => e.change > 0)
  .sort((a, b) => b.change - a.change)[0])
</script>

<template>
  <button type="button" class="card stack" @click="emit('open')">
    <span class="between"><h2>Muscles this week</h2><AppIcon name="right" class="muted" /></span>
    <span class="grid">
      <span v-for="m in muscles" :key="m.key" class="muscle" :class="{ enough: m.reached }">
        <span class="name">{{ MUSCLES[m.key] }}</span>
        <span class="bar"><span :style="{ inlineSize: `${m.fill}%` }" /></span>
        <span class="visually-hidden">{{ m.sets }}{{ m.target ? ` of ${m.target}` : '' }} sets</span>
      </span>
    </span>
    <span v-if="strongest" class="gain numeric">Getting stronger: {{ strongest.name.toLowerCase() }} <strong>+{{ strongest.change }}%</strong></span>
  </button>
</template>

<style scoped>
.card { inline-size: 100%; text-align: start; }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 20px; }
.muscle { display: grid; gap: 4px; font-size: 0.875rem; color: var(--muted); }
.enough { color: var(--ink); font-weight: 600; }
.bar { block-size: 7px; border-radius: 4px; background: var(--sunken); overflow: hidden; }
.bar span { display: block; block-size: 100%; border-radius: 4px; background: var(--bar-soft); }
.enough .bar span { background: var(--accent); }
.gain { padding: 10px 14px; border-radius: 12px; background: var(--accent-soft); font-size: 0.9375rem; }
</style>
