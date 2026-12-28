<script setup lang="ts">
import { ref } from 'vue'
import { GOALS, MUSCLE_KEYS, MUSCLES } from '../data/labels'
import { dailyProtein, data, exportData, latestWeight, logWeight, parseData, replaceData, today } from '../store'
import BottomSheet from './BottomSheet.vue'
import NumberField from './NumberField.vue'

const emit = defineEmits<{ close: [] }>()
const weight = ref(latestWeight.value)
const importMessage = ref('')

function saveWeight() {
  if (weight.value && weight.value !== latestWeight.value) logWeight(weight.value)
}

async function backUp() {
  const file = new File([exportData()], `workouts-${today.value}.json`, { type: 'application/json' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
    }
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

async function restore(event: Event) {
  const input = event.target as HTMLInputElement
  const text = await input.files?.[0]?.text()
  input.value = ''
  if (text === undefined) return
  const next = parseData(text)
  if (!next) { importMessage.value = 'That file is not a backup from this app.'; return }
  if (!confirm(`Replace everything here with this backup (${next.workouts.length} workouts)?`)) return
  replaceData(next)
  weight.value = latestWeight.value
  importMessage.value = 'Backup restored.'
}
</script>

<template>
  <BottomSheet title="You" @close="emit('close')">
    <div class="pair">
      <div class="field"><label for="height">Height (cm)</label><NumberField id="height" v-model="data.settings.heightCm" /></div>
      <div class="field"><label for="weight">Weight (kg)</label><NumberField id="weight" v-model="weight" @blur="saveWeight" /></div>
    </div>
    <fieldset>
      <legend>Sex</legend>
      <div class="chips">
        <label class="chip"><input v-model="data.settings.sex" type="radio" name="sex" value="female">Female</label>
        <label class="chip"><input v-model="data.settings.sex" type="radio" name="sex" value="male">Male</label>
      </div>
    </fieldset>
    <fieldset>
      <legend>Goal</legend>
      <div class="chips">
        <label v-for="(name, key) in GOALS" :key="key" class="chip"><input v-model="data.settings.goal" type="radio" name="goal" :value="key">{{ name }}</label>
      </div>
    </fieldset>

    <div class="result" aria-live="polite">
      <template v-if="dailyProtein">
        <p><strong>{{ dailyProtein }} g</strong> protein a day</p>
        <details class="small"><summary>How is this worked out?</summary>
          <p>Sex, height and weight give an estimate of your lean mass (Boer formula). Your goal sets the grams per kilo of it. It is a guide for healthy adults, not medical advice.</p>
        </details>
      </template>
      <p v-else>Fill this in to get your protein goal.</p>
    </div>

    <div class="field"><label for="weekly">Weekly training minutes</label><NumberField id="weekly" v-model="data.settings.weeklyMinutes" whole /></div>

    <fieldset>
      <legend>Priority muscles, get a higher weekly target</legend>
      <div class="chips">
        <label v-for="m in MUSCLE_KEYS" :key="m" class="chip"><input v-model="data.settings.priorityMuscles" type="checkbox" :value="m">{{ MUSCLES[m] }}</label>
      </div>
    </fieldset>

    <section class="stack">
      <h2>Backup</h2>
      <p class="muted small">Everything is stored only on this phone. Save a backup now and then.</p>
      <div class="pair">
        <button type="button" class="button" @click="backUp">Save</button>
        <label class="button">Restore<input class="visually-hidden" type="file" accept="application/json,.json" @change="restore"></label>
      </div>
      <p class="small" role="status">{{ importMessage }}</p>
    </section>
  </BottomSheet>
</template>

<style scoped>
.result { background: var(--accent-soft); border-radius: 12px; padding: 14px 16px; }
.result strong { font: 500 1.6rem/1 var(--title); }
summary { min-block-size: 32px; display: flex; align-items: center; color: var(--accent); font-weight: 600; }
</style>
