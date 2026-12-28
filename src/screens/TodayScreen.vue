<script setup lang="ts">
import { computed, ref } from 'vue'
import ActivitySheet from '../components/ActivitySheet.vue'
import AppIcon from '../components/AppIcon.vue'
import BottomSheet from '../components/BottomSheet.vue'
import ExerciseThumb from '../components/ExerciseThumb.vue'
import ProteinCard from '../components/ProteinCard.vue'
import SettingsSheet from '../components/SettingsSheet.vue'
import WorkoutRow from '../components/WorkoutRow.vue'
import { ACTIVITIES } from '../data/labels'
import { formatDay, weekdayIndex } from '../logic/dates'
import { minutesOn } from '../logic/training'
import { data, startWorkout, thisWeek, today, workoutsOn } from '../store'
import type { ActivityType, Routine } from '../types'

const emit = defineEmits<{ openWorkout: [] }>()

const settingsOpen = ref(false)
const choosing = ref(false)
const logging = ref<ActivityType | true | null>(null)

const doneToday = computed(() => workoutsOn(today.value))
const planned = computed(() => data.week[weekdayIndex(today.value)] ?? [])
const openRoutines = computed(() => planned.value
  .flatMap(p => (p.kind === 'routine' ? data.routines.filter(r => r.id === p.routineId) : []))
  .filter(r => !doneToday.value.some(w => w.title === r.name)))
const openActivities = computed(() => planned.value
  .flatMap(p => (p.kind === 'activity' ? [p.type] : []))
  .filter(type => !doneToday.value.some(w => w.type === type)))
const nextRoutine = computed(() => openRoutines.value[0])

const week = computed(() => thisWeek.value.map((day, i) => ({
  day,
  letter: formatDay(day, { weekday: 'narrow' }),
  state: workoutsOn(day).length ? 'done' : (data.week[i]?.length && day >= today.value) ? 'planned' : 'none',
})))
const weekMinutes = computed(() => thisWeek.value.reduce((sum, day) => sum + minutesOn(data.workouts, day), 0))

function start(routine?: Routine) {
  choosing.value = false
  startWorkout(routine)
  emit('openWorkout')
}
</script>

<template>
  <main class="screen">
    <header class="between">
      <div>
        <h1>{{ formatDay(today, { weekday: 'long' }) }}</h1>
        <p class="muted">{{ formatDay(today, { day: 'numeric', month: 'long' }) }}</p>
      </div>
      <button type="button" class="icon-button" aria-label="Settings" @click="settingsOpen = true"><AppIcon name="settings" /></button>
    </header>

    <section class="card stack train">
      <template v-if="data.active">
        <h2>{{ data.active.title }}</h2>
        <button type="button" class="button primary wide" @click="emit('openWorkout')">Continue workout</button>
      </template>
      <template v-else>
        <template v-if="nextRoutine">
          <div class="hero">
            <ExerciseThumb v-for="item in nextRoutine.items.slice(0, 3)" :key="item.exerciseId" :exercise-id="item.exerciseId" />
          </div>
          <div><h2>{{ nextRoutine.name }}</h2><p class="muted small">{{ nextRoutine.items.length }} exercises</p></div>
          <button type="button" class="button primary wide" @click="start(nextRoutine)">Start</button>
        </template>
        <button v-for="type in openActivities" :key="type" type="button" class="button wide" @click="logging = type">Log {{ ACTIVITIES[type].toLowerCase() }}</button>
        <div class="pair">
          <button type="button" class="button" :class="{ primary: !nextRoutine }" @click="choosing = true">{{ nextRoutine ? 'Other weights' : 'Start weights' }}</button>
          <button type="button" class="button" @click="logging = true">Log activity</button>
        </div>
      </template>
    </section>

    <ul v-if="doneToday.length" class="list">
      <WorkoutRow v-for="w in doneToday" :key="w.id" :workout="w" />
    </ul>

    <ProteinCard @setup="settingsOpen = true" />

    <section class="card stack">
      <div class="between">
        <h2>This week</h2>
        <p class="numeric"><strong>{{ weekMinutes }}</strong> <span class="muted">of {{ data.settings.weeklyMinutes }} min</span></p>
      </div>
      <ol class="week">
        <li v-for="d in week" :key="d.day" :class="[d.state, { today: d.day === today }]">
          <span aria-hidden="true">{{ d.letter }}</span>
          <span class="dot"><AppIcon v-if="d.state === 'done'" name="check" /></span>
          <span class="visually-hidden">{{ formatDay(d.day, { weekday: 'long' }) }}: {{ d.state === 'none' ? 'nothing' : d.state }}</span>
        </li>
      </ol>
    </section>

    <BottomSheet v-if="choosing" title="Start weights" dismissable @close="choosing = false">
      <ul class="list">
        <li v-for="r in data.routines" :key="r.id">
          <button type="button" class="list-button" @click="start(r)">
            <ExerciseThumb v-if="r.items[0]" :exercise-id="r.items[0].exerciseId" />
            <span class="grow"><h3>{{ r.name }}</h3><span class="muted small">{{ r.items.length }} exercises</span></span>
          </button>
        </li>
      </ul>
      <button type="button" class="button wide" @click="start()">Start empty</button>
    </BottomSheet>
    <ActivitySheet v-if="logging" :type="logging === true ? undefined : logging" @close="logging = null" @saved="logging = null" />
    <SettingsSheet v-if="settingsOpen" @close="settingsOpen = false" />
  </main>
</template>

<style scoped>
.train { gap: 14px; }
.hero { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
.week { display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; font-size: 0.8125rem; color: var(--muted); }
.week li { display: grid; justify-items: center; gap: 6px; }
.week .today { color: var(--ink); font-weight: 700; }
.dot { inline-size: 32px; block-size: 32px; border-radius: 50%; background: var(--sunken); display: grid; place-items: center; }
.dot svg { inline-size: 18px; }
.planned .dot { background: none; border: 2px dashed var(--accent); }
.done .dot { background: var(--accent); color: #fff; }
</style>
