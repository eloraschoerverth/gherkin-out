<script setup lang="ts">
import { computed, ref } from 'vue'
import { GOALS, MUSCLE_KEYS, MUSCLES } from '../data/labels'
import { dailyProtein, data, exportData, latestWeight, logWeight, parseData, replaceData, today } from '../store'
import BottomSheet from './BottomSheet.vue'
import NumberField from './NumberField.vue'

const emit = defineEmits<{ close: [] }>()
const weight = ref(latestWeight.value)
/** Zero or empty means no goal. */
const goalField = (key: 'sessionGoal' | 'minuteGoal') => computed({
  get: (): number | null => data.settings[key],
  set: value => { data.settings[key] = value || null },
})
/** Clearing the field while typing must not leave this one empty. */
const setGoal = computed({
  get: (): number | null => data.settings.setGoal,
  set: value => { if (value) data.settings.setGoal = value },
})
const sessions = goalField('sessionGoal')
const minutes = goalField('minuteGoal')
const importMessage = ref('')

function saveWeight() {
  if (weight.value && weight.value !== latestWeight.value) logWeight(weight.value)
}

function done() {
  saveWeight()
  emit('close')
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

    <section class="stack">
      <h2>Your weekly goals</h2>
      <div class="pair">
        <div class="field"><label for="sessions">Weights sessions</label><NumberField id="sessions" v-model="sessions" whole placeholder="No goal" /></div>
        <div class="field"><label for="weekly">Training minutes</label><NumberField id="weekly" v-model="minutes" whole placeholder="No goal" /></div>
        <div class="field"><label for="sets">Sets per muscle</label><NumberField id="sets" v-model="setGoal" whole /></div>
      </div>
    </section>

    <fieldset>
      <legend>Priority muscles, get a higher weekly target</legend>
      <div class="chips">
        <label v-for="m in MUSCLE_KEYS" :key="m" class="chip"><input v-model="data.settings.priorityMuscles" type="checkbox" :value="m">{{ MUSCLES[m] }}</label>
      </div>
    </fieldset>

    <button type="button" class="button primary wide" @click="done">Done</button>

    <details class="backup">
      <summary>Backup file</summary>
      <div class="stack">
        <p class="muted small">The app saves everything by itself, on this phone. A backup file is only for moving to a new phone or if you delete the app.</p>
        <div class="pair">
          <button type="button" class="button" @click="backUp">Create file</button>
          <label class="button">Restore file<input class="visually-hidden" type="file" accept="application/json,.json" @change="restore"></label>
        </div>
      </div>
    </details>
    <p v-if="importMessage" class="small" role="status">{{ importMessage }}</p>
  </BottomSheet>
</template>

<style scoped>
.result { background: var(--accent-soft); border-radius: 12px; padding: 14px 16px; }
.result strong { font-size: 1.6rem; font-weight: 650; line-height: 1; letter-spacing: -0.03em; }
summary { min-block-size: 32px; display: flex; align-items: center; color: var(--accent); font-weight: 600; }
</style>
