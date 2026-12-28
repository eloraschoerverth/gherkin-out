<script setup lang="ts">
import { computed } from 'vue'
import { figures } from '../figure/figures'
import PickleFigure from '../figure/PickleFigure.vue'
import { addDays, formatDay, weekDays } from '../logic/dates'
import { minutesOn } from '../logic/training'
import { weekHeadline } from '../logic/week'
import { data, muscleStatus, thisWeek, today, workoutsOn } from '../store'
import type { Day } from '../types'
import AppIcon from './AppIcon.vue'
import ProgressRing from './ProgressRing.vue'

const sessionsIn = (days: Day[]) => data.workouts.filter(w => w.type === 'strength' && days.includes(w.day)).length
const minutesIn = (days: Day[]) => days.reduce((sum, day) => sum + minutesOn(data.workouts, day), 0)

const status = computed(() => ({
  sessions: sessionsIn(thisWeek.value),
  sessionGoal: data.settings.weeklySessions,
  minutes: minutesIn(thisWeek.value),
  minuteGoal: data.settings.weeklyMinutes,
}))
const muscles = computed(() => muscleStatus(thisWeek.value))
const lastWeek = computed(() => {
  const days = weekDays(addDays(today.value, -7))
  const minutes = minutesIn(days)
  return minutes ? `Last week: ${sessionsIn(days)}× weights, ${minutes} min in total` : null
})
const days = computed(() => thisWeek.value.map((day, i) => ({
  day,
  state: workoutsOn(day).length ? 'done' : data.week[i]?.length && day >= today.value ? 'planned' : 'none',
})))
</script>

<template>
  <section class="overview" aria-labelledby="week-title">
    <div class="top">
      <div>
        <p class="eyebrow">This week</p>
        <h2 id="week-title">{{ weekHeadline(status) }}</h2>
        <p v-if="lastWeek" class="last numeric">{{ lastWeek }}</p>
      </div>
      <PickleFigure class="mascot" style="--limb: #a9c86c; --line: #14291c" :figure="figures.lateralRaise" />
    </div>
    <div class="rings">
      <ProgressRing :value="status.sessions" :goal="status.sessionGoal" label="Weights" />
      <ProgressRing :value="status.minutes" :goal="status.minuteGoal" label="Minutes" />
      <ProgressRing :value="muscles.filter(m => m.enough).length" :goal="muscles.length" label="Muscles" />
    </div>
    <ol class="days">
      <li v-for="d in days" :key="d.day" :class="[d.state, { today: d.day === today }]">
        <span aria-hidden="true">{{ formatDay(d.day, { weekday: 'narrow' }) }}</span>
        <span class="dot"><AppIcon v-if="d.state === 'done'" name="check" /></span>
        <span class="visually-hidden">{{ formatDay(d.day, { weekday: 'long' }) }}: {{ d.state === 'none' ? 'nothing' : d.state }}</span>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.overview {
  --lime: #d3e27c;
  color: #fff; border-radius: 26px; padding: 20px 18px 18px; display: grid; gap: 18px; overflow: hidden;
  background:
    radial-gradient(130% 90% at 100% 0%, #5c8a45 0%, transparent 60%),
    linear-gradient(160deg, #215f4c, #123a31);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.18), 0 18px 34px -16px rgb(18 58 49 / 0.65);
}
.top { display: grid; grid-template-columns: minmax(0, 1fr) 150px; align-items: end; }
.mascot { margin: -10px -12px -6px 0; }
.eyebrow { font-size: 0.875rem; opacity: 0.85; }
h2 { font-size: 1.7rem; line-height: 1.12; }
.last { margin-block-start: 8px; font-size: 0.8125rem; opacity: 0.85; }
.rings { display: grid; grid-template-columns: repeat(3, 1fr); }
.days { display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; font-size: 0.75rem; padding-block-start: 14px; border-block-start: 1px solid rgb(255 255 255 / 0.14); }
.days li { display: grid; justify-items: center; gap: 5px; }
.today { font-weight: 800; color: var(--lime); }
.dot { inline-size: 28px; block-size: 28px; border-radius: 50%; display: grid; place-items: center; background: rgb(255 255 255 / 0.12); }
.dot svg { inline-size: 16px; stroke-width: 2.6; }
.planned .dot { background: none; border: 2px dashed var(--lime); }
.done .dot { background: var(--lime); color: #17392c; }
</style>
