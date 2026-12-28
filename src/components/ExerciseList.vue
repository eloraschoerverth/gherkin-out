<script setup lang="ts">
import { computed, ref } from 'vue'
import { MUSCLE_KEYS, MUSCLES } from '../data/labels'
import { allExercises, isFavourite } from '../store'
import type { Muscle } from '../types'
import AppIcon from './AppIcon.vue'
import ExerciseForm from './ExerciseForm.vue'
import ExerciseThumb from './ExerciseThumb.vue'

const props = defineProps<{ /** Shows a check next to these. */ selected?: string[] }>()
const emit = defineEmits<{ pick: [id: string] }>()

const query = ref('')
const muscle = ref<Muscle | ''>('')
const creating = ref(false)

const results = computed(() => {
  const words = query.value.toLowerCase().split(/\s+/).filter(Boolean)
  return allExercises.value.filter(e =>
    (!muscle.value || e.muscle === muscle.value) &&
    words.every(word => `${e.name} ${MUSCLES[e.muscle]} ${e.equipment}`.toLowerCase().includes(word)))
})

const groups = computed(() => [
  { title: 'Favourites', items: results.value.filter(e => isFavourite(e.id)) },
  { title: 'More', items: results.value.filter(e => !isFavourite(e.id)) },
].filter(group => group.items.length))

function created(id: string) {
  creating.value = false
  query.value = ''
  emit('pick', id)
}
</script>

<template>
  <div class="stack">
    <search class="row">
      <div class="grow">
        <label class="visually-hidden" for="exercise-search">Search exercises</label>
        <input id="exercise-search" v-model="query" type="search" class="input" placeholder="Search" autocomplete="off" autocorrect="off" enterkeyhint="search">
      </div>
      <div class="filter">
        <label class="visually-hidden" for="muscle-filter">Muscle</label>
        <select id="muscle-filter" v-model="muscle" class="input">
          <option value="">All muscles</option>
          <option v-for="m in MUSCLE_KEYS" :key="m" :value="m">{{ MUSCLES[m] }}</option>
        </select>
      </div>
    </search>

    <section v-for="group in groups" :key="group.title" class="stack">
      <h2>{{ group.title }}</h2>
      <ul class="list">
      <li v-for="e in group.items" :key="e.id">
        <button type="button" class="list-button" :aria-pressed="props.selected ? props.selected.includes(e.id) : undefined" @click="emit('pick', e.id)">
          <ExerciseThumb :exercise-id="e.id" />
          <span class="grow">
            <h3>{{ e.name }}</h3>
            <span class="muted small">{{ MUSCLES[e.muscle] }} · {{ e.equipment }}</span>
          </span>
          <AppIcon v-if="props.selected?.includes(e.id)" name="check" class="picked" />
        </button>
      </li>
      </ul>
    </section>
    <p v-if="!results.length" class="muted">No exercise found.</p>

    <button type="button" class="button wide" @click="creating = true">
      <AppIcon name="plus" />{{ query && !results.length ? `Add “${query}”` : 'New exercise' }}
    </button>
    <ExerciseForm v-if="creating" :name="results.length ? '' : query" @close="creating = false" @saved="created" />
  </div>
</template>

<style scoped>
.filter { inline-size: 136px; }
.picked { color: var(--accent); }
</style>
