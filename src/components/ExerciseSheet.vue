<script setup lang="ts">
import { computed, ref } from 'vue'
import { MUSCLES } from '../data/labels'
import { findFigure } from '../figure/figures'
import PickleFigure from '../figure/PickleFigure.vue'
import { formatDay } from '../logic/dates'
import { formatSet } from '../logic/format'
import { data, findExercise, history, isFavourite, toggleFavourite } from '../store'
import AppIcon from './AppIcon.vue'
import BottomSheet from './BottomSheet.vue'
import ExerciseForm from './ExerciseForm.vue'
import SparkLine from './SparkLine.vue'

const props = defineProps<{ exerciseId: string }>()
const emit = defineEmits<{ close: [] }>()

const exercise = computed(() => findExercise(props.exerciseId))
const figure = computed(() => findFigure(exercise.value?.figure))
const reels = computed(() => data.reels.filter(r => r.exerciseIds.includes(props.exerciseId)))
const past = computed(() => history(props.exerciseId))
const playing = ref(!matchMedia('(prefers-reduced-motion: reduce)').matches)
const editing = ref(false)

function remove() {
  if (!confirm('Delete this exercise? Sets you logged with it stop counting towards your muscles.')) return
  data.customExercises = data.customExercises.filter(e => e.id !== props.exerciseId)
  for (const r of data.routines) r.items = r.items.filter(i => i.exerciseId !== props.exerciseId)
  for (const r of data.reels) r.exerciseIds = r.exerciseIds.filter(id => id !== props.exerciseId)
  emit('close')
}
</script>

<template>
  <BottomSheet v-if="exercise" :title="exercise.name" dismissable @close="emit('close')">
    <button v-if="figure" type="button" class="stage" :aria-label="playing ? 'Pause animation' : 'Play animation'" @click="playing = !playing">
      <PickleFigure :figure="figure" :playing="playing" />
      <AppIcon :name="playing ? 'pause' : 'play'" class="toggle" />
    </button>

    <div class="stack">
      <p v-if="exercise.summary">{{ exercise.summary }}</p>
      <p class="muted small">
        <strong>{{ MUSCLES[exercise.muscle] }}</strong><template v-if="exercise.secondary.length">, also {{ exercise.secondary.map(m => MUSCLES[m].toLowerCase()).join(', ') }}</template>
        · {{ exercise.equipment }}
      </p>
    </div>

    <button type="button" class="chip favourite" :aria-pressed="isFavourite(exercise.id)" @click="toggleFavourite(exercise.id)"><AppIcon name="star" />Favourite</button>

    <ol v-if="exercise.steps.length" class="steps">
      <li v-for="step in exercise.steps" :key="step">{{ step }}</li>
    </ol>
    <p v-if="exercise.tip" class="tip">{{ exercise.tip }}</p>

    <p v-if="exercise.sources?.length" class="small muted">Steps checked against
      <template v-for="(source, i) in exercise.sources" :key="source.url">{{ i ? ', ' : '' }}<a :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.title }}</a></template>
    </p>

    <section v-if="reels.length" class="stack">
      <h2>Reels</h2>
      <a v-for="reel in reels" :key="reel.id" class="button" :href="reel.url" target="_blank" rel="noopener noreferrer">{{ reel.title }}</a>
    </section>

    <section v-if="past.length" class="stack">
      <div class="between">
        <h2>Best sets</h2>
        <SparkLine v-if="past.length > 1" :values="past.slice(-8).map(p => p.score)" label="Progress over your last sessions" />
      </div>
      <ul class="list">
        <li v-for="(p, i) in past.slice(-5).reverse()" :key="i" class="between past">
          <span class="muted">{{ formatDay(p.day, { day: 'numeric', month: 'short' }) }}</span>
          <span class="numeric">{{ formatSet(p.best, exercise.timed) }}</span>
        </li>
      </ul>
    </section>

    <div v-if="exercise.custom" class="between">
      <button type="button" class="link" @click="editing = true">Edit</button>
      <button type="button" class="link danger" @click="remove">Delete</button>
    </div>
    <ExerciseForm v-if="editing" :exercise="exercise" @close="editing = false" @saved="editing = false" />
  </BottomSheet>
</template>

<style scoped>
.stage { position: relative; background: var(--accent-soft); border-radius: var(--radius); padding: 12px 24px 8px; }
.toggle { position: absolute; inset: auto 12px 12px auto; color: var(--muted); }
.steps { display: grid; gap: 10px; counter-reset: step; }
.steps li { display: grid; grid-template-columns: 28px 1fr; counter-increment: step; }
.steps li::before { content: counter(step); font-size: 1.1rem; font-weight: 650; line-height: 1.35; letter-spacing: -0.03em; color: var(--accent); }
.tip { background: var(--accent-soft); border-radius: 12px; padding: 12px 14px; }
.favourite { justify-self: start; }
.past { padding: 12px 16px; }
</style>
