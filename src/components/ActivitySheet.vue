<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ACTIVITIES, ACTIVITY_KEYS } from '../data/labels'
import { newId } from '../logic/id'
import { saveWorkout, today } from '../store'
import type { ActivityType, Workout } from '../types'
import BottomSheet from './BottomSheet.vue'
import NumberField from './NumberField.vue'

const props = defineProps<{ workout?: Workout; type?: ActivityType }>()
const emit = defineEmits<{ close: []; saved: [] }>()

const initialType = props.workout && props.workout.type !== 'strength' ? props.workout.type : props.type
const form = reactive({
  type: initialType ?? ('running' as ActivityType),
  day: props.workout?.day ?? today.value,
  minutes: props.workout?.minutes ?? (null as number | null),
  calories: props.workout?.calories ?? null,
  heartRate: props.workout?.heartRate ?? null,
})
const missingMinutes = ref(false)

function save() {
  missingMinutes.value = !form.minutes
  if (!form.minutes || !form.day) return
  saveWorkout({
    id: props.workout?.id ?? newId(),
    title: ACTIVITIES[form.type],
    exercises: [],
    ...form,
    minutes: form.minutes,
  })
  emit('saved')
}
</script>

<template>
  <BottomSheet :title="workout ? 'Edit activity' : 'Log activity'" @close="emit('close')">
    <form class="stack form" @submit.prevent="save">
      <fieldset>
        <legend>Type</legend>
        <div class="chips">
          <label v-for="t in ACTIVITY_KEYS" :key="t" class="chip"><input v-model="form.type" type="radio" name="type" :value="t">{{ ACTIVITIES[t] }}</label>
        </div>
      </fieldset>
      <div class="pair">
        <div class="field">
          <label for="minutes">Minutes</label>
          <NumberField id="minutes" v-model="form.minutes" whole :aria-invalid="missingMinutes" />
          <p v-if="missingMinutes" class="error" role="alert">Add the minutes.</p>
        </div>
        <div class="field">
          <label for="day">Day</label>
          <input id="day" v-model="form.day" class="input" type="date" :max="today" required>
        </div>
        <div class="field"><label for="calories">Calories burned (optional)</label><NumberField id="calories" v-model="form.calories" whole /></div>
        <div class="field"><label for="heart">Avg. heart rate (optional)</label><NumberField id="heart" v-model="form.heartRate" whole /></div>
      </div>
      <button type="submit" class="button primary wide">Save activity</button>
    </form>
  </BottomSheet>
</template>

<style scoped>
.form { gap: 20px; }
.field { align-content: end; }
</style>
