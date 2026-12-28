<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { FINISHES } from '../figure/finish'
import PickleFigure from '../figure/PickleFigure.vue'
import { activityKind } from '../logic/activity'
import { formatNumber } from '../logic/numbers'
import { activeMinutes, celebrating, describeType } from '../store'

const dialog = ref<HTMLDialogElement | null>(null)
onMounted(() => dialog.value?.showModal())

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const COLOURS = ['#d2ec6e', '#3f7420', '#f2b84b', '#f08a6b', '#ffffff']
const confetti = calm ? [] : Array.from({ length: 70 }, (_, i) => ({
  '--x': `${Math.random() * 100}vw`,
  '--drift': `${(Math.random() - 0.5) * 160}px`,
  '--turn': `${(Math.random() - 0.5) * 1440}deg`,
  '--time': `${2.4 + Math.random() * 2}s`,
  '--delay': `${Math.random() * 1.6}s`,
  background: COLOURS[i % COLOURS.length],
  borderRadius: i % 3 ? '2px' : '50%',
}))

const finish = FINISHES[celebrating.value ? activityKind(celebrating.value.type, describeType(celebrating.value.type).name) : 'other']

const facts = computed(() => {
  const workout = celebrating.value
  if (!workout) return []
  const sets = workout.exercises.flatMap(e => e.sets)
  const lifted = sets.reduce((sum, s) => sum + (s.weight ?? 0) * (s.reps ?? 0), 0)
  return [
    { value: workout.minutes, label: 'min' },
    ...(activeMinutes(workout) > workout.minutes ? [{ value: activeMinutes(workout), label: 'counted' }] : []),
    ...(sets.length ? [{ value: sets.length, label: sets.length === 1 ? 'set' : 'sets' }] : []),
    ...(lifted ? [{ value: formatNumber(Math.round(lifted)), label: 'kg lifted' }] : []),
  ]
})
</script>

<template>
  <dialog ref="dialog" aria-labelledby="celebration-title" @close="celebrating = null">
    <div class="confetti" aria-hidden="true"><span v-for="(style, i) in confetti" :key="i" :style="style" /></div>
    <div class="content">
      <PickleFigure :figure="finish.figure" :playing="!calm" />
      <h1 id="celebration-title">{{ celebrating?.title }} done!</h1>
      <p class="line">{{ finish.line }}</p>
      <p class="facts numeric"><span v-for="fact in facts" :key="fact.label"><strong>{{ fact.value }}</strong> {{ fact.label }}</span></p>
      <button type="button" class="button primary wide" autofocus @click="dialog?.close()">Nice</button>
    </div>
  </dialog>
</template>

<style scoped>
dialog { inline-size: 100vw; block-size: 100dvh; max-inline-size: none; max-block-size: none; padding: 0; border: 0; background: var(--lime); color: var(--ink); overflow: hidden; overscroll-behavior: contain; }
.content { max-inline-size: 420px; min-block-size: 100%; margin-inline: auto; padding: calc(var(--safe-top) + 24px) 24px calc(var(--safe-bottom) + 28px); display: grid; align-content: center; gap: 16px; text-align: center; }
h1 { font-size: 2.5rem; }
.line { margin-block-start: -8px; font-size: 1.125rem; }
.facts { display: flex; justify-content: center; gap: 20px; margin-block-end: 20px; }
.facts strong { font-size: 1.25rem; }
.confetti { position: absolute; inset: 0; pointer-events: none; }
.confetti span { position: absolute; inset: -20px auto auto var(--x); inline-size: 9px; block-size: 14px; animation: fall var(--time) var(--delay) cubic-bezier(0.3, 0.2, 0.6, 1) both; }
@keyframes fall { to { transform: translate(var(--drift), calc(100dvh + 40px)) rotate(var(--turn)); } }
</style>
