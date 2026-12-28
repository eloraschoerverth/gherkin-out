<script setup lang="ts">
import { ref, watch } from 'vue'
import { formatNumber, parseNumber } from '../logic/numbers'

const model = defineModel<number | null>({ required: true })
const props = defineProps<{ whole?: boolean }>()

const show = (value: number | null) => (value === null ? '' : formatNumber(value))
const text = ref(show(model.value))

watch(model, value => { if (parseNumber(text.value) !== value) text.value = show(value) })

function update() {
  const value = parseNumber(text.value)
  model.value = value !== null && props.whole ? Math.round(value) : value
}
</script>

<template>
  <input
    v-model="text" class="input numeric" type="text" :inputmode="whole ? 'numeric' : 'decimal'"
    autocomplete="off" enterkeyhint="done" @input="update" @blur="text = show(model)"
    @focus="($event.target as HTMLInputElement).select()"
  >
</template>
