<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { dance, run } from '../figure/dance'
import PickleFigure from '../figure/PickleFigure.vue'
import BottomSheet from './BottomSheet.vue'
import WorkoutRow from './WorkoutRow.vue'
import { data, minutesByType, thisWeek, weekStatus } from '../store'

const emit = defineEmits<{ setup: [] }>()

const RUN_MS = 1800
const PARTY_MS = 4000
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

/** Longest first; each type is one piece of the bar. */
const parts = computed(() => minutesByType(thisWeek.value))
const goal = computed(() => weekStatus.value.minuteGoal)
const reached = computed(() => goal.value !== null && weekStatus.value.minutes >= goal.value)
/** Without a goal the bar only shows the mix, so it is full. */
const share = computed(() => (weekStatus.value.minutes ? Math.min(weekStatus.value.minutes / (goal.value ?? 1), 1) : 0))

const card = ref<HTMLElement | null>(null)
const seen = ref(calm)
const mood = ref<'still' | 'running' | 'party'>('still')
let timer = 0

function go() {
  if (calm || !seen.value || !weekStatus.value.minutes) return
  clearTimeout(timer)
  mood.value = 'running'
  timer = window.setTimeout(() => {
    mood.value = reached.value ? 'party' : 'still'
    if (reached.value) timer = window.setTimeout(() => { mood.value = 'still' }, PARTY_MS)
  }, RUN_MS)
}
watch(() => [weekStatus.value.minutes, goal.value], go)

const observer = new IntersectionObserver(([entry]) => {
  if (!entry?.isIntersecting) return
  observer.disconnect()
  seen.value = true
  go()
}, { threshold: 0.6 })
onMounted(() => { if (card.value) observer.observe(card.value) })
onUnmounted(() => { observer.disconnect(); clearTimeout(timer) })

const listing = ref(false)
const workouts = computed(() => data.workouts.filter(w => thisWeek.value.includes(w.day)).sort((a, b) => b.day.localeCompare(a.day)))
</script>

<template>
  <section ref="card" class="card" :style="{ '--share': seen ? share : 0, '--run': `${RUN_MS}ms` }">
    <div class="between">
      <h2>Minutes this week</h2>
      <button v-if="!goal" type="button" class="link" @click="emit('setup')">Set a goal</button>
    </div>
    <p class="numeric total"><strong>{{ weekStatus.minutes }}</strong> <span class="muted">{{ goal ? `of ${goal} min` : 'min' }}</span></p>
    <div class="track" aria-hidden="true">
      <PickleFigure class="runner" :figure="mood === 'running' ? run : dance" :playing="mood !== 'still'" :still="1" />
      <svg v-if="goal" class="flag" viewBox="0 0 24 44"><path class="pole" d="M4 2V44" /><path class="cloth" :class="{ reached }" d="M4 3H22L17 10L22 17H4Z" /></svg>
      <div class="bar"><div class="done"><span v-for="p in parts" :key="p.type" :style="{ flexGrow: p.active, background: p.colour }" /></div></div>
    </div>
    <ul v-if="parts.length" class="legend small numeric">
      <li v-for="p in parts" :key="p.type"><span class="dot" :style="{ background: p.colour }" />{{ p.name }} <strong>{{ p.minutes }}</strong><span v-if="p.vigorous" class="muted">× 2</span></li>
    </ul>
    <button v-if="workouts.length" type="button" class="link" @click="listing = true">Edit or delete</button>
    <BottomSheet v-if="listing && workouts.length" title="This week" dismissable @close="listing = false">
      <ul class="list"><WorkoutRow v-for="w in workouts" :key="w.id" :workout="w" show-day /></ul>
    </BottomSheet>
  </section>
</template>

<style scoped>
.total { margin-block-start: 6px; }
.total strong { font-size: 2.75rem; line-height: 1; font-weight: 650; letter-spacing: -0.05em; }
.track { position: relative; padding-block-start: 78px; }
.runner {
  position: absolute; inset-block-end: 6px; inline-size: 116px; margin-inline-start: -58px;
  inset-inline-start: clamp(20px, var(--share) * 100%, 100% - 34px); transition: inset-inline-start var(--run) cubic-bezier(0.4, 0, 0.3, 1);
}
.runner :deep(.shadow) { display: none; }
.flag { position: absolute; inset: auto 0 18px auto; block-size: 40px; }
.pole { fill: none; stroke: var(--ink); stroke-width: 2.5; stroke-linecap: round; }
.cloth { fill: var(--sunken); stroke: var(--ink); stroke-width: 2; stroke-linejoin: round; }
.cloth.reached { fill: var(--lime); }
.bar { block-size: 18px; border-radius: 9px; background: var(--sunken); overflow: hidden; }
.done { display: flex; gap: 2px; block-size: 100%; inline-size: calc(var(--share) * 100%); border-radius: 9px; overflow: hidden; transition: inline-size var(--run) cubic-bezier(0.4, 0, 0.3, 1); }
.done span { flex-basis: 0; }
.legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin-block-start: 14px; }
.legend li { display: flex; align-items: center; gap: 6px; }
.dot { inline-size: 10px; block-size: 10px; border-radius: 50%; }
@media (prefers-reduced-motion: reduce) { .runner, .done { transition: none; } }
</style>
