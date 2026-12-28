<script setup lang="ts">
import { computed } from 'vue'
import { findFigure } from '../figure/figures'
import HareFigure from '../figure/HareFigure.vue'
import { findExercise } from '../store'

const props = defineProps<{ exerciseId: string }>()
const exercise = computed(() => findExercise(props.exerciseId))
const figure = computed(() => findFigure(exercise.value?.figure))
</script>

<template>
  <span class="thumb">
    <HareFigure v-if="figure" :figure="figure" />
    <span v-else class="initial" aria-hidden="true">{{ exercise?.name[0] ?? '?' }}</span>
  </span>
</template>

<style scoped>
.thumb { display: block; }
.initial { display: grid; place-items: center; aspect-ratio: 200 / 170; font: 500 1.4rem var(--title); color: var(--accent); }
</style>
