<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import BarChart from '../components/BarChart.vue'
import ExerciseSheet from '../components/ExerciseSheet.vue'
import MonthView from '../components/MonthView.vue'
import NumberField from '../components/NumberField.vue'
import SparkLine from '../components/SparkLine.vue'
import WorkoutRow from '../components/WorkoutRow.vue'
import { MUSCLES } from '../data/labels'
import { addDays, addMonths, formatDay, weekDays } from '../logic/dates'
import { formatSet } from '../logic/format'
import { formatNumber } from '../logic/numbers'
import { trend } from '../logic/training'
import { activeMinutesOn, allExercises, dailyProtein, data, history, latestWeight, logWeight, minutesByType, muscleStatus, progressView, proteinOn, today } from '../store'

const weeksBack = ref(0)
const monthsBack = ref(0)
const monthly = computed(() => progressView.value === 'month')
const back = computed({
  get: () => (monthly.value ? monthsBack.value : weeksBack.value),
  set: value => { (monthly.value ? monthsBack : weeksBack).value = value },
})
const month = computed(() => addMonths(today.value, -monthsBack.value))
const monthName = computed(() => formatDay(month.value, month.value.slice(0, 4) === today.value.slice(0, 4) ? { month: 'long' } : { month: 'long', year: 'numeric' }))
const viewing = ref<string | null>(null)
const showAll = ref(false)

const days = computed(() => weekDays(addDays(today.value, -7 * weeksBack.value)))
const weekName = computed(() => {
  if (weeksBack.value === 0) return 'This week'
  if (weeksBack.value === 1) return 'Last week'
  return `${formatDay(days.value[0]!, { day: 'numeric', month: 'short' })} – ${formatDay(days.value[6]!, { day: 'numeric', month: 'short' })}`
})

const muscles = computed(() => muscleStatus(days.value))
const reachedCount = computed(() => muscles.value.filter(m => m.reached).length)

const minutes = computed(() => days.value.map(day => ({ day, value: activeMinutesOn(day) })))
const total = computed(() => minutes.value.reduce((sum, m) => sum + m.value, 0))
const byType = computed(() => minutesByType(days.value))

const strength = computed(() => allExercises.value
  .map(exercise => ({ exercise, past: history(exercise.id) }))
  .filter(({ past }) => past.length > 1)
  .map(({ exercise, past }) => ({ exercise, last: past.at(-1)!, scores: past.slice(-8).map(p => p.score), change: trend(past) ?? 0 }))
  .sort((a, b) => b.last.day.localeCompare(a.last.day)))

const protein = computed(() => days.value.map(day => ({ day, value: proteinOn(day) })))
const proteinHits = computed(() => protein.value.filter(p => dailyProtein.value && p.value >= dailyProtein.value).length)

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
      <h1>{{ monthly ? monthName : weekName }}</h1>
      <div class="row arrows">
        <button type="button" class="icon-button" :aria-label="`Previous ${progressView}`" @click="back++"><AppIcon name="left" /></button>
        <button type="button" class="icon-button" :aria-label="`Next ${progressView}`" :disabled="back === 0" @click="back--"><AppIcon name="right" /></button>
      </div>
    </header>
    <div class="switch">
      <button type="button" :aria-pressed="monthly" @click="progressView = 'month'">Month</button>
      <button type="button" :aria-pressed="!monthly" @click="progressView = 'week'">Week</button>
    </div>

    <MonthView v-if="monthly" :key="month" :month="month" />
    <template v-else>

    <section class="card stack">
      <div>
        <h2>{{ reachedCount }} of {{ muscles.length }} muscle groups {{ data.settings.setGoal ? 'on goal' : 'trained' }}</h2>
        <p class="muted small">Sets per week</p>
      </div>
      <ul class="muscles">
        <li v-for="m in muscles" :key="m.key">
          <span>{{ MUSCLES[m.key] }}</span>
          <span class="bar"><span class="fill" :class="{ enough: m.reached }" :style="{ inlineSize: `${m.fill}%` }" /></span>
          <span class="numeric count">{{ formatNumber(m.sets) }}<span v-if="m.target" class="muted">/{{ m.target }}</span></span>
        </li>
      </ul>
    </section>

    <section class="card stack">
      <div class="between"><h2>Minutes</h2><p class="numeric"><strong>{{ total }}</strong> <span class="muted">{{ data.settings.minuteGoal ? `of ${data.settings.minuteGoal}` : 'min' }}</span></p></div>
      <BarChart :bars="minutes" unit="min" :today="today" />
      <p v-if="byType.length" class="small muted numeric">{{ byType.map(t => `${t.name} ${t.minutes}${t.vigorous ? ' × 2' : ''}`).join(' · ') }}</p>
    </section>

    <section class="card stack">
      <div class="between"><h2>Protein</h2><p v-if="dailyProtein" class="numeric"><strong>{{ proteinHits }}</strong> <span class="muted">of 7 days on goal</span></p></div>
      <BarChart :bars="protein" unit="g" :today="today" :goal="dailyProtein" />
    </section>

    </template>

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
.switch { display: grid; grid-template-columns: 1fr 1fr; padding: 4px; border-radius: 999px; background: var(--sunken); }
.switch button { min-block-size: 44px; border-radius: 999px; font-weight: 600; color: var(--muted); }
.switch [aria-pressed='true'] { background: var(--surface); color: var(--ink); box-shadow: var(--shadow); }
.icon-button:disabled { opacity: 0.3; }
.muscles { display: grid; gap: 10px; }
.muscles li { display: grid; grid-template-columns: 92px 1fr 50px; gap: 10px; align-items: center; font-size: 0.9375rem; }
.bar { position: relative; block-size: 12px; background: var(--sunken); border-radius: 4px; }
.fill { position: absolute; inset: 0 auto 0 0; border-radius: 4px; background: var(--bar-soft); }
.fill.enough { background: var(--accent); }
.count { text-align: end; }
.change { inline-size: 48px; text-align: end; font-weight: 600; }
summary { min-block-size: 44px; display: flex; align-items: center; color: var(--accent); font-weight: 600; cursor: pointer; }
</style>
