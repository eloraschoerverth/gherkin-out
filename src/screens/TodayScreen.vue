<script setup lang="ts">
import { computed, ref } from 'vue'
import ActivitySheet from '../components/ActivitySheet.vue'
import AppIcon from '../components/AppIcon.vue'
import BottomSheet from '../components/BottomSheet.vue'
import ExerciseThumb from '../components/ExerciseThumb.vue'
import MinutesCard from '../components/MinutesCard.vue'
import MuscleCard from '../components/MuscleCard.vue'
import ProteinCard from '../components/ProteinCard.vue'
import SessionsCard from '../components/SessionsCard.vue'
import SettingsSheet from '../components/SettingsSheet.vue'
import WeekStrip from '../components/WeekStrip.vue'
import WorkoutRow from '../components/WorkoutRow.vue'
import { ACTIVITIES } from '../data/labels'
import { figures, findFigure } from '../figure/figures'
import PickleFigure from '../figure/PickleFigure.vue'
import { weekdayIndex } from '../logic/dates'
import { weekHeadline } from '../logic/week'
import { data, findExercise, startWorkout, today, weekStatus, workoutsOn } from '../store'
import type { ActivityType, Routine } from '../types'

const emit = defineEmits<{ openWorkout: []; openProgress: [] }>()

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

const heroFigure = computed(() => {
  const first = data.active?.exercises[0]?.exerciseId ?? nextRoutine.value?.items[0]?.exerciseId
  return findFigure(first && findExercise(first)?.figure) ?? figures.lateralRaise
})
const heroNote = computed(() => {
  if (data.active) return 'In progress'
  if (nextRoutine.value) return `${nextRoutine.value.items.length} exercises planned today`
  return 'Pick a routine or start empty'
})

function start(routine?: Routine) {
  choosing.value = false
  startWorkout(routine)
  emit('openWorkout')
}
</script>

<template>
  <main class="screen">
    <header class="between">
      <h1>{{ weekHeadline(weekStatus) }}</h1>
      <button type="button" class="icon-button" aria-label="Settings" @click="settingsOpen = true"><AppIcon name="settings" /></button>
    </header>
    <WeekStrip />

    <section class="hero">
      <div class="intro">
        <h2>{{ data.active?.title ?? nextRoutine?.name ?? 'Weights' }}</h2>
        <p>{{ heroNote }}</p>
      </div>
      <PickleFigure class="mascot" :figure="heroFigure" />
      <div class="actions">
        <button v-if="data.active" type="button" class="button primary wide" @click="emit('openWorkout')">Continue</button>
        <button v-else-if="nextRoutine" type="button" class="button primary wide" @click="start(nextRoutine)">Start</button>
        <button v-else type="button" class="button primary wide" @click="choosing = true">Start</button>
      </div>
    </section>
    <div v-if="!data.active" class="more">
      <button v-for="type in openActivities" :key="type" type="button" class="button" @click="logging = type">Log {{ ACTIVITIES[type].toLowerCase() }}</button>
      <button v-if="nextRoutine" type="button" class="button" @click="choosing = true">Other weights</button>
      <button type="button" class="button" @click="logging = true"><AppIcon name="plus" />Log activity</button>
    </div>

    <ul v-if="doneToday.length" class="list">
      <WorkoutRow v-for="w in doneToday" :key="w.id" :workout="w" />
    </ul>

    <MinutesCard @setup="settingsOpen = true" />
    <SessionsCard @setup="settingsOpen = true" />
    <ProteinCard @setup="settingsOpen = true" />

    <MuscleCard @open="emit('openProgress')" />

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
h1 { max-inline-size: 9em; }
.hero {
  display: grid; grid-template-columns: minmax(0, 1fr) 168px; align-items: center; gap: 0 4px;
  padding: 20px; border-radius: 28px; background: var(--lime);
}
.hero h2 { font-size: 1.75rem; line-height: 1.05; letter-spacing: -0.04em; }
.hero p { margin-block-start: 8px; font-size: 0.9375rem; }
.mascot { margin: -8px -14px 6px 0; }
.actions { grid-column: 1 / -1; }
.more { display: flex; flex-wrap: wrap; gap: 8px; }
.more .button { flex: 1 1 40%; background: var(--surface); }
</style>
