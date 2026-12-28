<script setup lang="ts">
import { computed } from 'vue'
import { weekStatus } from '../store'

const emit = defineEmits<{ setup: [] }>()
const segments = computed(() => Math.max(weekStatus.value.sessionGoal ?? 0, weekStatus.value.sessions))
</script>

<template>
  <section class="card stack">
    <div class="between">
      <h2>Weights this week</h2>
      <p v-if="weekStatus.sessionGoal" class="numeric"><strong>{{ weekStatus.sessions }}</strong> <span class="muted">of {{ weekStatus.sessionGoal }}</span></p>
      <button v-else type="button" class="link" @click="emit('setup')">Set a goal</button>
    </div>
    <div v-if="segments" class="segments" aria-hidden="true"><span v-for="n in segments" :key="n" :class="{ on: n <= weekStatus.sessions }" /></div>
  </section>
</template>

<style scoped>
.segments { display: flex; gap: 5px; }
.segments span { flex: 1; block-size: 18px; border-radius: 9px; background: var(--sunken); }
.segments .on { background: var(--accent); }
</style>
