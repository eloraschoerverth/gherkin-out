<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import ExerciseForm from '../components/ExerciseForm.vue'
import ExerciseList from '../components/ExerciseList.vue'
import ExerciseSheet from '../components/ExerciseSheet.vue'

const viewing = ref<string | null>(null)
const creating = ref(false)

function created(id: string) {
  creating.value = false
  viewing.value = id
}
</script>

<template>
  <main class="screen">
    <header class="between">
      <h1>Exercises</h1>
      <button type="button" class="button primary" @click="creating = true"><AppIcon name="plus" />New</button>
    </header>
    <ExerciseList @pick="viewing = $event" />
    <ExerciseForm v-if="creating" @close="creating = false" @saved="created" />
    <ExerciseSheet v-if="viewing" :exercise-id="viewing" @close="viewing = null" />
  </main>
</template>
