<script setup lang="ts">
import BottomSheet from './BottomSheet.vue'
import ExerciseList from './ExerciseList.vue'

const selected = defineModel<string[]>({ required: true })
const emit = defineEmits<{ close: [] }>()

const toggle = (id: string) => {
  selected.value = selected.value.includes(id) ? selected.value.filter(other => other !== id) : [...selected.value, id]
}
</script>

<template>
  <BottomSheet title="Choose exercises" @close="emit('close')">
    <ExerciseList :selected="selected" @pick="toggle" />
    <div class="done"><button type="button" class="button primary wide" @click="emit('close')">Done</button></div>
  </BottomSheet>
</template>

<style scoped>
.done { position: sticky; inset-block-end: calc(var(--safe-bottom) + 12px); }
</style>
