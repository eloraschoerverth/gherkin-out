<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import ExerciseSheet from '../components/ExerciseSheet.vue'
import NumberField from '../components/NumberField.vue'
import SparkLine from '../components/SparkLine.vue'
import WorkoutRow from '../components/WorkoutRow.vue'
import { MUSCLE_KEYS, MUSCLES, WORKOUTS } from '../data/labels'
import { addDays, formatDay, weekDays } from '../logic/dates'
import { formatSet } from '../logic/format'
import { formatNumber } from '../logic/numbers'
import { GROWTH_SETS, IDEAL_SETS, minutesOn, PRIORITY_SETS, trend, weeklySets } from '../logic/training'
import { allExercises, dailyProtein, data, findExercise, history, latestWeight, logWeight, proteinDays, proteinOn, today } from '../store'
import type { WorkoutType } from '../types'

const weeksBack = ref(0)
const viewing = ref<string | null>(null)
const showAll = ref(false)

const days = computed(() => weekDays(addDays(today.value, -7 * weeksBack.value)))
const weekName = computed(() => {
  if (weeksBack.value === 0) return 'This week'
  if (weeksBack.value === 1) return 'Last week'
  return `${formatDay(days.value[0]!, { day: 'numeric', month: 'short' })} – ${formatDay(days.value[6]!, { day: 'numeric', month: 'short' })}`
})

const volume = computed(() => weeklySets(data.workouts, days.value, findExercise))
const muscles = computed(() => MUSCLE_KEYS.map(key => {
  const target = data.settings.priorityMuscles.includes(key) ? PRIORITY_SETS : IDEAL_SETS
  const sets = volume.value[key]
  return { key, sets, target, enough: sets >= GROWTH_SETS, fill: Math.min(sets / target, 1) * 100, mark: (GROWTH_SETS / target) * 100 }
}))
const enoughCount = computed(() => muscles.value.filter(m => m.enough).length)

const minutes = computed(() => days.value.map(day => ({ day, value: minutesOn(data.workouts, day) })))
const total = computed(() => minutes.value.reduce((sum, m) => sum + m.value, 0))
const highest = computed(() => Math.max(60, ...minutes.value.map(m => m.value)))
const byType = computed(() => {
  const sums = new Map<WorkoutType, number>()
  for (const w of data.workouts) if (days.value.includes(w.day)) sums.set(w.type, (sums.get(w.type) ?? 0) + w.minutes)
  return [...sums].sort((a, b) => b[1] - a[1])
})

const strength = computed(() => allExercises.value
  .map(exercise => ({ exercise, past: history(exercise.id) }))
  .filter(({ past }) => past.length > 1)
  .map(({ exercise, past }) => ({ exercise, last: past.at(-1)!, scores: past.slice(-8).map(p => p.score), change: trend(past) ?? 0 }))
  .sort((a, b) => b.last.day.localeCompare(a.last.day)))

const proteinHits = computed(() => proteinDays.value.filter(d => dailyProtein.value && proteinOn(d) >= dailyProtein.value).length)

const workouts = computed(() => [...data.workouts].sort((a, b) => b.day.localeCompare(a.day)))
const weight = ref<number | null>(null)
const weighIns = computed(() => [...data.weighIns].sort((a, b) => a.day.localeCompare(b.day)))
function saveWeight() {
  if (weight.value) logWeight(weight.value)
  weight.value = null
}
</script>

<template>
  <main class="screen">
    <header class="between">
      <h1>{{ weekName }}</h1>
      <div class="row arrows">
        <button type="button" class="icon-button" aria-label="Previous week" @click="weeksBack++"><AppIcon name="left" /></button>
        <button type="button" class="icon-button" aria-label="Next week" :disabled="weeksBack === 0" @click="weeksBack--"><AppIcon name="right" /></button>
      </div>
    </header>

    <section class="card stack">
      <div>
        <h2>{{ enoughCount }} of {{ muscles.length }} muscle groups trained enough to grow</h2>
        <p class="muted small">Sets per week. The line marks {{ GROWTH_SETS }}, a solid minimum.</p>
      </div>
      <ul class="muscles">
        <li v-for="m in muscles" :key="m.key">
          <span>{{ MUSCLES[m.key] }}</span>
          <span class="bar"><span class="fill" :class="{ enough: m.enough }" :style="{ inlineSize: `${m.fill}%` }" /><span class="mark" :style="{ insetInlineStart: `${m.mark}%` }" /></span>
          <span class="numeric count">{{ formatNumber(m.sets) }}<span class="muted">/{{ m.target }}</span></span>
        </li>
      </ul>
    </section>

    <section class="card stack">
      <div class="between"><h2>Minutes</h2><p class="numeric"><strong>{{ total }}</strong> <span class="muted">of {{ data.settings.weeklyMinutes }}</span></p></div>
      <ol class="columns">
        <li v-for="m in minutes" :key="m.day">
          <span class="numeric value">{{ m.value || '' }}</span>
          <span class="column" :style="{ blockSize: `${(m.value / highest) * 88}px` }" />
          <span class="muted"><span aria-hidden="true">{{ formatDay(m.day, { weekday: 'narrow' }) }}</span><span class="visually-hidden">{{ formatDay(m.day, { weekday: 'long' }) }}</span></span>
        </li>
      </ol>
      <p v-if="byType.length" class="small muted numeric">{{ byType.map(([type, sum]) => `${WORKOUTS[type]} ${sum}`).join(' · ') }}</p>
    </section>

    <section class="stack">
      <h2>Strength</h2>
      <ul v-if="strength.length" class="list">
        <li v-for="s in strength" :key="s.exercise.id">
          <button type="button" class="list-button" @click="viewing = s.exercise.id">
            <span class="grow"><h3>{{ s.exercise.name }}</h3><span class="muted small numeric">{{ formatSet(s.last.best, s.exercise.timed) }}</span></span>
            <SparkLine :values="s.scores" :label="`${s.exercise.name} over your last sessions`" />
            <span class="numeric change">{{ s.change > 0 ? '+' : '' }}{{ s.change }}%</span>
          </button>
        </li>
      </ul>
      <p v-else class="muted">Do an exercise twice and you'll see here whether you're getting stronger.</p>
    </section>

    <p v-if="dailyProtein" class="card">Protein goal reached on <strong>{{ proteinHits }} of the last 7 days</strong>.</p>

    <section v-if="workouts.length" class="stack">
      <h2>Workouts</h2>
      <ul class="list"><WorkoutRow v-for="w in showAll ? workouts : workouts.slice(0, 5)" :key="w.id" :workout="w" show-day /></ul>
      <button v-if="!showAll && workouts.length > 5" type="button" class="link" @click="showAll = true">Show all {{ workouts.length }}</button>
    </section>

    <details class="weight">
      <summary>Body weight</summary>
      <div class="card stack">
        <div v-if="latestWeight" class="between">
          <p class="numeric"><strong>{{ formatNumber(latestWeight) }} kg</strong> <span class="muted small">{{ formatDay(weighIns.at(-1)!.day, { day: 'numeric', month: 'short' }) }}</span></p>
          <SparkLine v-if="weighIns.length > 1" :values="weighIns.slice(-12).map(w => w.kg)" label="Body weight over time" />
        </div>
        <form class="row" @submit.prevent="saveWeight">
          <div class="grow"><label class="visually-hidden" for="new-weight">Weight in kg</label><NumberField id="new-weight" v-model="weight" placeholder="kg today" /></div>
          <button type="submit" class="button" :disabled="!weight">Log</button>
        </form>
      </div>
    </details>

    <ExerciseSheet v-if="viewing" :exercise-id="viewing" @close="viewing = null" />
  </main>
</template>

<style scoped>
.arrows { gap: 0; }
.icon-button:disabled { opacity: 0.3; }
.muscles { display: grid; gap: 10px; }
.muscles li { display: grid; grid-template-columns: 92px 1fr 50px; gap: 10px; align-items: center; font-size: 0.9375rem; }
.bar { position: relative; block-size: 12px; background: var(--sunken); border-radius: 4px; }
.fill { position: absolute; inset: 0 auto 0 0; border-radius: 4px; background: #8fb5aa; }
.fill.enough { background: var(--accent); }
.mark { position: absolute; inset-block: -3px; inline-size: 2px; background: var(--ink); opacity: 0.45; }
.count { text-align: end; }
.columns { display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; font-size: 0.8125rem; align-items: end; }
.columns li { display: grid; justify-items: center; gap: 4px; }
.column { inline-size: 24px; min-block-size: 2px; border-radius: 4px 4px 0 0; background: var(--accent); }
.value { font-weight: 600; }
.change { inline-size: 48px; text-align: end; font-weight: 600; }
summary { min-block-size: 44px; display: flex; align-items: center; color: var(--accent); font-weight: 600; cursor: pointer; }
</style>
