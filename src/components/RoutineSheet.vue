<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { newId } from '../logic/id'
import { data, exerciseName, react, removeRoutine } from '../store'
import type { Routine, RoutineItem } from '../types'
import AppIcon from './AppIcon.vue'
import BottomSheet from './BottomSheet.vue'
import ExercisePicker from './ExercisePicker.vue'

const props = defineProps<{ routine?: Routine }>()
const emit = defineEmits<{ close: [] }>()

const form = reactive({
  name: props.routine?.name ?? '',
  items: (props.routine?.items ?? []).map((item): RoutineItem => ({ ...item })),
})
const picking = ref(false)
const chosen = computed({
  get: () => form.items.map(i => i.exerciseId),
  set: ids => { form.items = ids.map(id => form.items.find(i => i.exerciseId === id) ?? { exerciseId: id, sets: 3 }) },
})

function moveUp(index: number) {
  const [item] = form.items.splice(index, 1)
  if (item) form.items.splice(index - 1, 0, item)
}
function save() {
  const routine: Routine = { id: props.routine?.id ?? newId(), name: form.name.trim() || 'Routine', items: form.items }
  const index = data.routines.findIndex(r => r.id === routine.id)
  if (index === -1) {
    data.routines.push(routine)
    react('wink', 'Good plan!')
  }
  else data.routines[index] = routine
  emit('close')
}
function remove() {
  if (!props.routine || !confirm('Delete this routine? Your logged workouts stay.')) return
  removeRoutine(props.routine.id)
  emit('close')
}
</script>

<template>
  <BottomSheet :title="routine ? 'Edit routine' : 'New routine'" @close="emit('close')">
    <form class="stack form" @submit.prevent="save">
      <div class="field"><label for="routine-name">Name</label><input id="routine-name" v-model="form.name" class="input" autocomplete="off" placeholder="Leg day"></div>
      <ul v-if="form.items.length" class="list">
        <li v-for="(item, i) in form.items" :key="item.exerciseId" class="item">
          <div class="between"><h3>{{ exerciseName(item.exerciseId) }}</h3>
            <button type="button" class="icon-button" :aria-label="`Remove ${exerciseName(item.exerciseId)}`" @click="form.items.splice(i, 1)"><AppIcon name="close" /></button></div>
          <div class="row">
            <button type="button" class="icon-button step" aria-label="Fewer sets" :disabled="item.sets === 1" @click="item.sets--"><AppIcon name="minus" /></button>
            <span class="numeric sets">{{ item.sets }} {{ item.sets === 1 ? 'set' : 'sets' }}</span>
            <button type="button" class="icon-button step" aria-label="More sets" :disabled="item.sets === 10" @click="item.sets++"><AppIcon name="plus" /></button>
            <button v-if="i > 0" type="button" class="icon-button up" :aria-label="`Move ${exerciseName(item.exerciseId)} up`" @click="moveUp(i)"><AppIcon name="up" /></button>
          </div>
        </li>
      </ul>
      <button type="button" class="button wide" @click="picking = true"><AppIcon name="plus" />Choose exercises</button>
      <button type="submit" class="button primary wide" :disabled="!form.items.length">Save routine</button>
      <button v-if="routine" type="button" class="link danger" @click="remove">Delete routine</button>
    </form>
    <ExercisePicker v-if="picking" v-model="chosen" @close="picking = false" />
  </BottomSheet>
</template>

<style scoped>
.form { gap: 16px; }
.item { padding: 6px 6px 10px 16px; }
.step { background: var(--sunken); }
.step:disabled { opacity: 0.4; }
.sets { min-inline-size: 52px; text-align: center; }
.up { margin-inline-start: auto; }
</style>
