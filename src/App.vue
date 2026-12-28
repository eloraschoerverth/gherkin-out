<script setup lang="ts">
import { ref, shallowRef, watch } from 'vue'
import AppIcon from './components/AppIcon.vue'
import CelebrationSheet from './components/CelebrationSheet.vue'
import PicklePeek from './components/PicklePeek.vue'
import WorkoutScreen from './components/WorkoutScreen.vue'
import LibraryScreen from './screens/LibraryScreen.vue'
import PlanScreen from './screens/PlanScreen.vue'
import ProgressScreen from './screens/ProgressScreen.vue'
import TodayScreen from './screens/TodayScreen.vue'
import { celebrating, data, progressView, reaction, saveFailed } from './store'

const tabs = [
  { id: 'today', label: 'Today', screen: TodayScreen },
  { id: 'plan', label: 'Plan', screen: PlanScreen },
  { id: 'library', label: 'Exercises', screen: LibraryScreen },
  { id: 'progress', label: 'Progress', screen: ProgressScreen },
] as const

const current = shallowRef<(typeof tabs)[number]>(tabs[0])
const workoutOpen = ref(data.active !== null)

function openWeek() {
  progressView.value = 'week'
  current.value = tabs[3]
}

watch(() => data.active, (active, before) => {
  if (active && !before) workoutOpen.value = true
  if (!active) workoutOpen.value = false
})
watch([current, workoutOpen], () => window.scrollTo(0, 0), { flush: 'post' })
</script>

<template>
  <p v-if="saveFailed" class="warning" role="alert">Your phone's storage is full, so new entries aren't being saved.</p>
  <WorkoutScreen v-if="data.active && workoutOpen" :active="data.active" @close="workoutOpen = false" />
  <template v-else>
    <component :is="current.screen" @open-workout="workoutOpen = true" @open-progress="openWeek" />
    <nav aria-label="Main">
      <button v-for="tab in tabs" :key="tab.id" type="button" :aria-current="tab.id === current.id ? 'page' : undefined" @click="current = tab">
        <AppIcon :name="tab.id" /><span>{{ tab.label }}</span>
      </button>
    </nav>
  </template>
  <CelebrationSheet v-if="celebrating" />
  <PicklePeek v-if="reaction" :key="reaction.id" />
</template>

<style scoped>
nav {
  position: fixed; inset: auto 0 0; z-index: 2; display: flex; justify-content: center;
  padding: 8px 8px max(var(--safe-bottom), 8px); background: var(--surface); border-block-start: 1px solid var(--line);
}
nav button { flex: 1; max-inline-size: 110px; min-block-size: 50px; display: grid; justify-items: center; align-content: center; gap: 2px; color: var(--muted); font-size: 0.6875rem; font-weight: 500; }
nav button svg { inline-size: 56px; block-size: 28px; padding-block: 2px; border-radius: 14px; }
nav button[aria-current] { color: var(--ink); font-weight: 650; }
nav button[aria-current] svg { background: var(--lime); }
.warning { padding: calc(var(--safe-top) + 12px) 16px 12px; background: var(--danger); color: #fff; }
</style>
