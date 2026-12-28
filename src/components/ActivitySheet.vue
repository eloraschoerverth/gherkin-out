<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { newId } from '../logic/id'
import { data, describeType, saveWorkout, today } from '../store'
import type { ActivityType, Workout, WorkoutType } from '../types'
import ActivityTypeSheet from './ActivityTypeSheet.vue'
import AppIcon from './AppIcon.vue'
import BottomSheet from './BottomSheet.vue'
import NumberField from './NumberField.vue'

const props = defineProps<{ workout?: Workout; type?: WorkoutType }>()
const emit = defineEmits<{ close: []; saved: [] }>()

const initialType = props.workout && props.workout.type !== 'strength' ? props.workout.type : props.type
const lastType = () => data.workouts.findLast(w => data.activityTypes.some(t => t.id === w.type))?.type

const form = reactive({
  type: initialType ?? lastType() ?? '',
  day: props.workout?.day ?? today.value,
  minutes: props.workout?.minutes ?? (null as number | null),
  calories: props.workout?.calories ?? null,
  heartRate: props.workout?.heartRate ?? null,
})
const missingMinutes = ref(false)
const missingType = ref(false)
const typeSheet = ref<ActivityType | true | null>(null)
const selected = computed(() => data.activityTypes.find(t => t.id === form.type))
/** A workout of a deleted type can still be edited without changing it. */
const types = computed(() => (form.type && !selected.value ? [...data.activityTypes, { id: form.type, ...describeType(form.type) }] : data.activityTypes))

function typeSaved(id: string) {
  form.type = id
  typeSheet.value = null
}
function closeTypes() {
  typeSheet.value = null
  if (!props.workout && !selected.value) form.type = ''
}

function save() {
  missingMinutes.value = !form.minutes
  missingType.value = !form.type
  if (!form.minutes || !form.day || !form.type) return
  saveWorkout({
    id: props.workout?.id ?? newId(),
    title: describeType(form.type).name,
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
          <label v-for="t in types" :key="t.id" class="chip"><input v-model="form.type" type="radio" name="type" :value="t.id">{{ t.name }}</label>
          <button type="button" class="chip new" @click="typeSheet = true"><AppIcon name="plus" />New type</button>
        </div>
        <p v-if="missingType" class="error" role="alert">Pick a type.</p>
        <button v-if="selected" type="button" class="link small" @click="typeSheet = selected">Edit or delete “{{ selected.name }}”</button>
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
    <ActivityTypeSheet v-if="typeSheet" :type="typeSheet === true ? undefined : typeSheet" @close="closeTypes" @saved="typeSaved" />
  </BottomSheet>
</template>

<style scoped>
.form { gap: 20px; }
.field { align-content: end; }
</style>
