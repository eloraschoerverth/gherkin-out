<script setup lang="ts">
import { computed, ref } from 'vue'
import PickleJar from '../figure/PickleJar.vue'
import PickleStamp from '../figure/PickleStamp.vue'
import { formatDay, monthDays, WEEKDAYS, weekdayIndex } from '../logic/dates'
import { JAR_LINES, jarFace, monthGoal } from '../logic/jar'
import { minutesOn } from '../logic/training'
import { data, today, workoutsOn } from '../store'
import type { Day } from '../types'
import BottomSheet from './BottomSheet.vue'
import SettingsSheet from './SettingsSheet.vue'
import WorkoutRow from './WorkoutRow.vue'

const props = defineProps<{ /** Any day of the month. */ month: Day }>()

const days = computed(() => monthDays(props.month))
const minutes = computed(() => days.value.reduce((sum, day) => sum + minutesOn(data.workouts, day), 0))
const goal = computed(() => data.settings.minuteGoal && monthGoal(data.settings.minuteGoal, days.value.length))
const fill = computed(() => (goal.value ? minutes.value / goal.value : 0))

const cells = computed(() => days.value.map(day => ({ day, workouts: workoutsOn(day) })))
const activeDays = computed(() => cells.value.filter(c => c.workouts.length).length)
const opened = ref<Day | null>(null)
const openedWorkouts = computed(() => (opened.value ? workoutsOn(opened.value) : []))
const settingsOpen = ref(false)
const longDate = (day: Day) => formatDay(day, { weekday: 'long', day: 'numeric', month: 'long' })
</script>

<template>
  <section class="card jar-card">
    <PickleJar class="jar" :fill="fill" />
    <div class="facts">
      <h2>{{ goal ? JAR_LINES[jarFace(fill)] : 'My jar needs a goal' }}</h2>
      <p class="numeric"><strong>{{ minutes }}</strong> <span class="muted">{{ goal ? `of ${goal} min` : 'min' }}</span></p>
      <p v-if="goal" class="muted small">Your weekly goal, for the whole month</p>
      <button v-else type="button" class="button primary" @click="settingsOpen = true">Set a goal</button>
    </div>
  </section>

  <section class="card stack">
    <div class="between"><h2>Pickle days</h2><p class="numeric"><strong>{{ activeDays }}</strong> <span class="muted">{{ activeDays === 1 ? 'day' : 'days' }}</span></p></div>
    <div>
      <div class="week names" aria-hidden="true"><span v-for="name in WEEKDAYS" :key="name">{{ name[0] }}</span></div>
      <ol class="week">
        <li v-for="({ day, workouts }, i) in cells" :key="day" :style="i ? undefined : { gridColumnStart: weekdayIndex(day) + 1 }" :class="{ today: day === today, future: day > today }" :aria-current="day === today ? 'date' : undefined">
          <button v-if="workouts.length" type="button" :aria-label="`${longDate(day)}: ${workouts.map(w => w.title).join(', ')}`" @click="opened = day">
            <span class="date numeric">{{ i + 1 }}</span><PickleStamp class="stamp" />
          </button>
          <span v-else class="date numeric">{{ i + 1 }}</span>
        </li>
      </ol>
    </div>
  </section>

  <BottomSheet v-if="opened && openedWorkouts.length" :title="longDate(opened)" dismissable @close="opened = null">
    <ul class="list"><WorkoutRow v-for="w in openedWorkouts" :key="w.id" :workout="w" /></ul>
  </BottomSheet>
  <SettingsSheet v-if="settingsOpen" @close="settingsOpen = false" />
</template>

<style scoped>
.jar-card { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 16px; align-items: center; }
.facts { display: grid; gap: 8px; justify-items: start; }
.facts h2 { font-size: 1.5rem; line-height: 1.08; letter-spacing: -0.035em; }
.facts strong { font-size: 1.25rem; }
.week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); text-align: center; }
.names { margin-block-end: 6px; font-size: 0.75rem; color: var(--muted); }
li, li button { display: grid; justify-items: center; align-content: start; inline-size: 100%; min-block-size: 68px; }
.date { inline-size: 24px; line-height: 20px; border-radius: 10px; font-size: 0.75rem; color: var(--muted); }
.future .date { opacity: 0.55; }
.today .date { background: var(--ink); color: #fff; font-weight: 650; }
.stamp { inline-size: 27px; margin-block-start: 2px; }
@media (prefers-reduced-motion: no-preference) {
  .stamp { animation: land 0.4s cubic-bezier(0.3, 1.6, 0.5, 1) backwards; }
  @keyframes land { from { transform: translateY(-8px) scale(0.6); opacity: 0; } }
}
</style>
