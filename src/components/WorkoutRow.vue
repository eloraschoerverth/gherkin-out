<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatDay } from '../logic/dates'
import { formatSet } from '../logic/format'
import { data, editWorkout, exerciseName, findExercise, removeWorkout } from '../store'
import type { Workout } from '../types'
import ActivitySheet from './ActivitySheet.vue'
import AppIcon from './AppIcon.vue'
import BottomSheet from './BottomSheet.vue'

const props = defineProps<{ workout: Workout; showDay?: boolean }>()

const open = ref(false)
const editing = ref(false)

const facts = computed(() => [
  props.showDay && formatDay(props.workout.day, { weekday: 'short', day: 'numeric', month: 'short' }),
  `${props.workout.minutes} min`,
  props.workout.calories && `${props.workout.calories} kcal`,
  props.workout.heartRate && `${props.workout.heartRate} bpm`,
].filter(Boolean).join(' · '))

function edit() {
  if (props.workout.type !== 'strength') { editing.value = true; return }
  if (data.active) { alert('Finish your current workout first.'); return }
  editWorkout(props.workout)
}

function remove() {
  if (confirm('Delete this workout?')) removeWorkout(props.workout.id)
}
</script>

<template>
  <li>
    <button type="button" class="list-button" @click="open = true">
      <span class="grow"><h3>{{ workout.title }}</h3><span class="muted small numeric">{{ facts }}</span></span>
      <AppIcon name="right" class="muted" />
    </button>
    <BottomSheet v-if="open" :title="workout.title" dismissable @close="open = false">
      <p class="muted">{{ facts }}</p>
      <ul v-if="workout.exercises.length" class="stack">
        <li v-for="log in workout.exercises" :key="log.id" class="card">
          <h3>{{ exerciseName(log.exerciseId) }}</h3>
          <p class="muted numeric">{{ log.sets.map(s => formatSet(s, findExercise(log.exerciseId)?.timed)).join(', ') }}</p>
        </li>
      </ul>
      <div class="between">
        <button type="button" class="link" @click="edit">Edit</button>
        <button type="button" class="link danger" @click="remove">Delete</button>
      </div>
      <ActivitySheet v-if="editing" :workout="workout" @close="editing = false" @saved="editing = false" />
    </BottomSheet>
  </li>
</template>
