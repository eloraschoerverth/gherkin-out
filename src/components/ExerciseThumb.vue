<script setup lang="ts">
import { computed } from 'vue'
import { findFigure } from '../figure/figures'
import PickleFigure from '../figure/PickleFigure.vue'
import { findExercise } from '../store'

const props = defineProps<{ exerciseId: string }>()
const exercise = computed(() => findExercise(props.exerciseId))
const figure = computed(() => findFigure(exercise.value?.figure))
</script>

<template>
  <span class="thumb">
    <PickleFigure v-if="figure" :figure="figure" />
    <span v-else class="initial" aria-hidden="true">{{ exercise?.name[0] ?? '?' }}</span>
  </span>
</template>

<style scoped>
.thumb { display: block; padding: 4px 3px; border-radius: 12px; background: linear-gradient(180deg, #f5f8ec, #e4ecd8); }
.initial { display: grid; place-items: center; aspect-ratio: 200 / 170; font: 500 1.4rem var(--title); color: var(--accent); }
</style>
