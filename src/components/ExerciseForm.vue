<script setup lang="ts">
import { reactive, ref } from 'vue'
import { EXERCISES } from '../data/exercises'
import { MUSCLE_KEYS, MUSCLES } from '../data/labels'
import { newId } from '../logic/id'
import { data, react } from '../store'
import type { Exercise, Muscle } from '../types'
import BottomSheet from './BottomSheet.vue'

const props = defineProps<{ exercise?: Exercise; name?: string }>()
const emit = defineEmits<{ close: []; saved: [id: string] }>()

const form = reactive({
  name: props.exercise?.name ?? props.name ?? '',
  muscle: props.exercise?.muscle ?? ('glutes' as Muscle),
  secondary: [...(props.exercise?.secondary ?? [])],
  notes: props.exercise?.summary ?? '',
  figure: props.exercise?.figure ?? '',
  timed: props.exercise?.timed ?? false,
})
const missingName = ref(false)

const looks = EXERCISES.filter((e, i) => EXERCISES.findIndex(other => other.figure === e.figure) === i)

function save() {
  missingName.value = form.name.trim() === ''
  if (missingName.value) return
  const exercise: Exercise = {
    id: props.exercise?.id ?? newId(),
    name: form.name.trim(),
    muscle: form.muscle,
    secondary: form.secondary.filter(m => m !== form.muscle),
    equipment: props.exercise?.equipment ?? 'Own exercise',
    summary: form.notes.trim(),
    steps: props.exercise?.steps ?? [],
    figure: form.figure || undefined,
    timed: form.timed,
    custom: true,
  }
  const index = data.customExercises.findIndex(e => e.id === exercise.id)
  if (index === -1) {
    data.customExercises.push(exercise)
    data.favourites.push(exercise.id)
    react('wink', 'Ooh, a new one!')
  }
  else data.customExercises[index] = exercise
  emit('saved', exercise.id)
}
</script>

<template>
  <BottomSheet :title="exercise ? 'Edit exercise' : 'New exercise'" @close="emit('close')">
    <form class="stack form" @submit.prevent="save">
      <div class="field">
        <label for="exercise-name">Name</label>
        <input id="exercise-name" v-model="form.name" class="input" required :aria-invalid="missingName" autocomplete="off">
        <p v-if="missingName" class="error" role="alert">Give it a name.</p>
      </div>
      <div class="field">
        <label for="exercise-muscle">Main muscle</label>
        <select id="exercise-muscle" v-model="form.muscle" class="input">
          <option v-for="m in MUSCLE_KEYS" :key="m" :value="m">{{ MUSCLES[m] }}</option>
        </select>
      </div>
      <fieldset>
        <legend>Also trains</legend>
        <div class="chips">
          <label v-for="m in MUSCLE_KEYS.filter(m => m !== form.muscle)" :key="m" class="chip">
            <input v-model="form.secondary" type="checkbox" :value="m">{{ MUSCLES[m] }}
          </label>
        </div>
      </fieldset>
      <div class="field">
        <label for="exercise-notes">How it works</label>
        <textarea id="exercise-notes" v-model="form.notes" class="input" />
      </div>
      <div class="field">
        <label for="exercise-figure">Animation</label>
        <select id="exercise-figure" v-model="form.figure" class="input">
          <option value="">None</option>
          <option v-for="e in looks" :key="e.id" :value="e.figure">Like {{ e.name.toLowerCase() }}</option>
        </select>
      </div>
      <fieldset>
        <legend>Count</legend>
        <div class="chips">
          <label class="chip"><input v-model="form.timed" type="radio" name="timed" :value="false">Reps</label>
          <label class="chip"><input v-model="form.timed" type="radio" name="timed" :value="true">Seconds</label>
        </div>
      </fieldset>
      <button type="submit" class="button primary wide">Save exercise</button>
    </form>
  </BottomSheet>
</template>

<style scoped>.form { gap: 20px; }</style>
