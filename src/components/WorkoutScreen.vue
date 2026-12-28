<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import { formatSet } from '../logic/format'
import { newId } from '../logic/id'
import { data, doneExercises, exerciseName, findExercise, lastSets, newLog, saveWorkout, today } from '../store'
import type { ActiveWorkout, ExerciseLog, SetLog } from '../types'
import AppIcon from './AppIcon.vue'
import BottomSheet from './BottomSheet.vue'
import ExercisePicker from './ExercisePicker.vue'
import ExerciseSheet from './ExerciseSheet.vue'
import ExerciseThumb from './ExerciseThumb.vue'
import NumberField from './NumberField.vue'

const props = defineProps<{ active: ActiveWorkout }>()
const emit = defineEmits<{ close: [] }>()

const now = ref(Date.now())
let timer = 0
onMounted(() => { timer = window.setInterval(() => { now.value = Date.now() }, 10_000) })
onUnmounted(() => clearInterval(timer))
const minutes = computed(() => Math.max(1, Math.round((now.value - props.active.startedAt) / 60_000)))

const picking = ref(false)
const viewing = ref<string | null>(null)
const invalidSet = ref<string | null>(null)

const chosen = computed({
  get: () => props.active.exercises.map(e => e.exerciseId),
  set: ids => {
    const kept = props.active.exercises.filter(e => ids.includes(e.exerciseId))
    const added = ids.filter(id => !kept.some(e => e.exerciseId === id))
    if (kept.length < props.active.exercises.length && !confirmDrop(ids)) return
    props.active.exercises = [...kept, ...added.map(id => newLog(id))]
  },
})

function confirmDrop(ids: string[]) {
  const dropped = props.active.exercises.filter(e => !ids.includes(e.exerciseId))
  return !dropped.some(e => e.sets.some(s => s.done)) || confirm('Remove this exercise and its sets?')
}
const removeExercise = (log: ExerciseLog) => { chosen.value = chosen.value.filter(id => id !== log.exerciseId) }

function toggle(log: ExerciseLog, set: SetLog) {
  if (!set.done && !set.reps) { invalidSet.value = set.id; return }
  invalidSet.value = null
  set.done = !set.done
  if (!set.done) return
  const next = log.sets.slice(log.sets.indexOf(set) + 1).find(s => !s.done)
  if (next) {
    next.weight ??= set.weight
    next.reps ??= set.reps
  }
}
function addSet(log: ExerciseLog) {
  const last = log.sets.at(-1)
  log.sets.push({ id: newId(), weight: last?.weight ?? null, reps: last?.reps ?? null, done: false })
}
const previous = (log: ExerciseLog) => {
  const timed = findExercise(log.exerciseId)?.timed
  return lastSets(log.exerciseId, props.active.editing?.id).map(s => formatSet(s, timed)).join(', ')
}

/* Finishing */
const finishing = ref(false)
const result = reactive({ day: today.value, minutes: 0 as number | null, calories: null as number | null, heartRate: null as number | null })
const done = computed(() => doneExercises(props.active))
const unchecked = computed(() => props.active.exercises.flatMap(e => e.sets).filter(s => !s.done).length)

function finish() {
  now.value = Date.now()
  const { editing } = props.active
  Object.assign(result, {
    day: editing?.day ?? today.value,
    minutes: editing?.minutes ?? minutes.value,
    calories: editing?.calories ?? null,
    heartRate: editing?.heartRate ?? null,
  })
  finishing.value = true
}
function save() {
  if (!result.minutes || !result.day || !done.value.length) return
  saveWorkout({
    id: props.active.editing?.id ?? newId(),
    type: 'strength',
    title: props.active.title.trim() || 'Weights',
    exercises: done.value,
    day: result.day,
    minutes: result.minutes,
    calories: result.calories,
    heartRate: result.heartRate,
  })
  data.active = null
}
function discard() {
  if (confirm(props.active.editing ? 'Discard your changes?' : 'Discard this workout?')) data.active = null
}
</script>

<template>
  <main class="screen workout">
    <header class="row">
      <button type="button" class="icon-button" aria-label="Back to app, workout keeps running" @click="emit('close')"><AppIcon name="down" /></button>
      <div class="grow">
        <h1>{{ active.title }}</h1>
        <p class="muted small numeric">{{ active.editing ? 'Editing' : `${minutes} min` }}</p>
      </div>
      <button type="button" class="button primary" @click="finish">Finish</button>
    </header>

    <p v-if="!active.exercises.length" class="muted">Add your first exercise to get going.</p>

    <section v-for="log in active.exercises" :key="log.id" class="card stack">
      <div class="row head">
        <button type="button" class="row grow name" @click="viewing = log.exerciseId">
          <ExerciseThumb :exercise-id="log.exerciseId" class="thumb" />
          <span class="grow"><h2>{{ exerciseName(log.exerciseId) }}</h2>
            <span v-if="previous(log)" class="muted small numeric">Last: {{ previous(log) }}</span></span>
        </button>
        <button type="button" class="icon-button" :aria-label="`Remove ${exerciseName(log.exerciseId)}`" @click="removeExercise(log)"><AppIcon name="close" /></button>
      </div>

      <div class="sets">
        <div class="set muted small" aria-hidden="true"><span>Set</span><span>kg</span><span>{{ findExercise(log.exerciseId)?.timed ? 'Seconds' : 'Reps' }}</span><span /></div>
        <div v-for="(set, i) in log.sets" :key="set.id" class="set" :class="{ done: set.done }">
          <span class="numeric muted">{{ i + 1 }}</span>
          <NumberField v-model="set.weight" :aria-label="`Set ${i + 1} weight in kg`" />
          <NumberField v-model="set.reps" whole :aria-label="`Set ${i + 1} ${findExercise(log.exerciseId)?.timed ? 'seconds' : 'reps'}`" :aria-invalid="invalidSet === set.id" />
          <button type="button" class="tick" :aria-pressed="set.done" :aria-label="`Set ${i + 1} done`" @click="toggle(log, set)"><AppIcon name="check" /></button>
        </div>
      </div>
      <div class="between">
        <button type="button" class="link" @click="addSet(log)">Add set</button>
        <button v-if="log.sets.length > 1" type="button" class="link quiet" @click="log.sets.pop()">Remove last</button>
      </div>
    </section>

    <button type="button" class="button wide" @click="picking = true"><AppIcon name="plus" />Add exercise</button>
    <button type="button" class="link danger" @click="discard">{{ active.editing ? 'Discard changes' : 'Discard workout' }}</button>

    <ExercisePicker v-if="picking" v-model="chosen" @close="picking = false" />
    <ExerciseSheet v-if="viewing" :exercise-id="viewing" @close="viewing = null" />
    <BottomSheet v-if="finishing" title="Finish workout" @close="finishing = false">
      <p v-if="!done.length">Tick off at least one set first.</p>
      <form v-else class="stack form" @submit.prevent="save">
        <div class="field"><label for="title">Name</label><input id="title" v-model="active.title" class="input" autocomplete="off"></div>
        <div class="pair">
          <div class="field"><label for="minutes">Minutes</label><NumberField id="minutes" v-model="result.minutes" whole /></div>
          <div class="field"><label for="day">Day</label><input id="day" v-model="result.day" class="input" type="date" :max="today" required></div>
          <div class="field"><label for="calories">Calories burned (optional)</label><NumberField id="calories" v-model="result.calories" whole /></div>
          <div class="field"><label for="heart">Avg. heart rate (optional)</label><NumberField id="heart" v-model="result.heartRate" whole /></div>
        </div>
        <p v-if="unchecked" class="muted small">{{ unchecked }} unticked {{ unchecked === 1 ? 'set' : 'sets' }} won't be saved.</p>
        <button type="submit" class="button primary wide" :disabled="!result.minutes">Save workout</button>
      </form>
    </BottomSheet>
  </main>
</template>

<style scoped>
.workout { gap: 16px; }
.head { gap: 4px; }
.name { text-align: start; }
.thumb { inline-size: 64px; flex: none; }
h1 { font-size: 1.5rem; }
h2 { font-size: 1.125rem; }
.sets { display: grid; gap: 8px; }
.set { display: grid; grid-template-columns: 28px 1fr 1fr 48px; gap: 8px; align-items: center; }
.set :deep(.input) { text-align: center; background: var(--page); border-color: transparent; }
.set :deep(.input[aria-invalid='true']) { border-color: var(--danger); }
.set.done :deep(.input) { background: var(--accent-soft); }
.tick { block-size: 50px; border-radius: 16px; display: grid; place-items: center; background: var(--sunken); color: var(--muted); }
.tick[aria-pressed='true'] { background: var(--lime); color: var(--ink); }
.quiet { color: var(--muted); font-weight: 400; }
.form { gap: 20px; }
.field { align-content: end; }
</style>
