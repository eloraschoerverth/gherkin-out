<script setup lang="ts">
import { ref, shallowRef, watch } from 'vue'
import AppIcon from './components/AppIcon.vue'
import WorkoutScreen from './components/WorkoutScreen.vue'
import LibraryScreen from './screens/LibraryScreen.vue'
import PlanScreen from './screens/PlanScreen.vue'
import ProgressScreen from './screens/ProgressScreen.vue'
import TodayScreen from './screens/TodayScreen.vue'
import { data, saveFailed } from './store'

const tabs = [
  { id: 'today', label: 'Today', screen: TodayScreen },
  { id: 'plan', label: 'Plan', screen: PlanScreen },
  { id: 'library', label: 'Exercises', screen: LibraryScreen },
  { id: 'progress', label: 'Progress', screen: ProgressScreen },
] as const

const current = shallowRef<(typeof tabs)[number]>(tabs[0])
const workoutOpen = ref(data.active !== null)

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
    <component :is="current.screen" @open-workout="workoutOpen = true" @open-progress="current = tabs[3]" />
    <nav aria-label="Main">
      <button v-for="tab in tabs" :key="tab.id" type="button" :aria-current="tab.id === current.id ? 'page' : undefined" @click="current = tab">
        <AppIcon :name="tab.id" /><span>{{ tab.label }}</span>
      </button>
    </nav>
  </template>
</template>

<style scoped>
nav {
  position: fixed; inset: auto 14px calc(max(var(--safe-bottom) - 12px, 0px) + 10px); z-index: 2;
  max-inline-size: 440px; margin-inline: auto; padding: 5px; display: flex; border-radius: 24px;
  background: rgb(255 255 255 / 0.94); backdrop-filter: blur(18px) saturate(1.5); -webkit-backdrop-filter: blur(18px) saturate(1.5);
  border: 1px solid rgb(255 255 255 / 0.9); box-shadow: 0 1px 2px rgb(23 50 40 / 0.08), 0 14px 32px -10px rgb(23 50 40 / 0.35);
}
nav button {
  flex: 1; min-block-size: 52px; border-radius: 19px;
  display: grid; place-items: center; align-content: center; gap: 2px; color: var(--muted); font-size: 0.6875rem; font-weight: 500;
}
nav button[aria-current] { color: var(--accent); font-weight: 700; background: var(--accent-soft); }
.warning { padding: calc(var(--safe-top) + 12px) 16px 12px; background: var(--danger); color: #fff; }
</style>
