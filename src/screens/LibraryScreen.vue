<script setup lang="ts">
import { ref } from 'vue'
import ExerciseList from '../components/ExerciseList.vue'
import ExerciseSheet from '../components/ExerciseSheet.vue'
import ReelSheet from '../components/ReelSheet.vue'
import { data, exerciseName } from '../store'
import type { Reel } from '../types'

const view = ref<'exercises' | 'reels'>('exercises')
const viewing = ref<string | null>(null)
const reelOpen = ref<Reel | true | null>(null)
</script>

<template>
  <main class="screen library">
    <h1 class="visually-hidden">Library</h1>
    <div class="switch">
      <button type="button" :aria-pressed="view === 'exercises'" @click="view = 'exercises'">Exercises</button>
      <button type="button" :aria-pressed="view === 'reels'" @click="view = 'reels'">Reels</button>
    </div>

    <ExerciseList v-if="view === 'exercises'" @pick="viewing = $event" />
    <section v-else class="stack">
      <article v-for="reel in data.reels" :key="reel.id" class="card stack">
        <div><h2>{{ reel.title }}</h2><p v-if="reel.exerciseIds.length" class="muted small">{{ reel.exerciseIds.map(exerciseName).join(', ') }}</p></div>
        <div class="pair">
          <a class="button primary" :href="reel.url" target="_blank" rel="noopener noreferrer">Watch</a>
          <button type="button" class="button" @click="reelOpen = reel">Edit</button>
        </div>
      </article>
      <p v-if="!data.reels.length" class="muted">Save routines you find on Instagram and link them to your exercises.</p>
      <button type="button" class="button wide" :class="{ primary: !data.reels.length }" @click="reelOpen = true">Add reel</button>
    </section>

    <ExerciseSheet v-if="viewing" :exercise-id="viewing" @close="viewing = null" />
    <ReelSheet v-if="reelOpen" :reel="reelOpen === true ? undefined : reelOpen" @close="reelOpen = null" />
  </main>
</template>

<style scoped>
.library { gap: 16px; }
.switch { display: grid; grid-template-columns: 1fr 1fr; background: var(--sunken); border-radius: 14px; padding: 4px; }
.switch button { min-block-size: 44px; border-radius: 10px; font-weight: 600; color: var(--muted); }
.switch button[aria-pressed='true'] { background: var(--surface); color: var(--ink); }
</style>
