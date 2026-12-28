<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { addDays } from '../logic/dates'
import { readHealthExport, type HealthWorkout } from '../logic/health'
import { addFromHealth, matchHealth, today } from '../store'
import BottomSheet from './BottomSheet.vue'

const emit = defineEmits<{ close: [] }>()

const PERIODS = [{ days: 30, name: 'Last 30 days' }, { days: 90, name: '3 months' }, { days: 365, name: '1 year' }, { days: Infinity, name: 'All' }]
const reading = ref(false)
const problem = ref('')
const all = shallowRef<HealthWorkout[] | null>(null)
const period = ref(30)
const skipped = ref<string[]>([])

const inPeriod = computed(() => (all.value ?? []).filter(w => period.value === Infinity || w.day > addDays(today.value, -period.value)))
const match = computed(() => matchHealth(inPeriod.value))
const activities = computed(() => {
  const counts = new Map<string, number>()
  for (const w of match.value.fresh) counts.set(w.activity, (counts.get(w.activity) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1])
})
const fresh = computed(() => match.value.fresh.filter(w => !skipped.value.includes(w.activity)))
const label = computed(() => {
  if (fresh.value.length) return `Add ${fresh.value.length} ${fresh.value.length === 1 ? 'workout' : 'workouts'}`
  return match.value.known.length ? 'Fill in calories and heart rate' : ''
})

function toggle(activity: string) {
  skipped.value = skipped.value.includes(activity) ? skipped.value.filter(a => a !== activity) : [...skipped.value, activity]
}

async function read(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  reading.value = true
  problem.value = ''
  try {
    all.value = await readHealthExport(file)
    if (!all.value) problem.value = 'That is not a file from the Health app.'
  } catch {
    problem.value = 'This file could not be read. Try exporting it again.'
  }
  reading.value = false
  input.value = ''
}

function add() {
  addFromHealth(fresh.value, match.value.known)
  emit('close')
}
</script>

<template>
  <BottomSheet title="Apple Health" @close="emit('close')">
    <template v-if="!all">
      <ol class="steps">
        <li>Open the <strong>Health</strong> app and tap your picture</li>
        <li>Tap <strong>Export All Health Data</strong> and wait, this can take a few minutes</li>
        <li>Choose <strong>Save to Files</strong></li>
        <li>Pick that file here</li>
      </ol>
      <label class="button primary wide" :class="{ busy: reading }">{{ reading ? 'Reading…' : 'Choose file' }}<input class="visually-hidden" type="file" accept=".zip,.xml,application/zip,text/xml" :disabled="reading" @change="read"></label>
      <p class="muted small">Only workouts are taken, and the file never leaves your phone. Delete it from Files afterwards, it holds all your health data.</p>
      <p v-if="problem" class="error" role="alert">{{ problem }}</p>
    </template>
    <template v-else>
      <fieldset>
        <legend>From</legend>
        <div class="chips">
          <label v-for="p in PERIODS" :key="p.name" class="chip"><input v-model="period" type="radio" name="period" :value="p.days">{{ p.name }}</label>
        </div>
      </fieldset>
      <fieldset v-if="activities.length">
        <legend>Workouts</legend>
        <div class="chips">
          <label v-for="[activity, count] in activities" :key="activity" class="chip numeric"><input type="checkbox" :checked="!skipped.includes(activity)" @change="toggle(activity)">{{ activity === 'strength' ? 'Weights' : activity }} {{ count }}</label>
        </div>
      </fieldset>
      <p v-else class="muted">Nothing new in this period.</p>
      <p v-if="match.known.length" class="muted small">{{ match.known.length }} you logged yourself {{ match.known.length === 1 ? 'gets its' : 'get their' }} calories and heart rate filled in where empty.</p>
      <button v-if="label" type="button" class="button primary wide" @click="add">{{ label }}</button>
    </template>
  </BottomSheet>
</template>

<style scoped>
.steps { display: grid; gap: 12px; counter-reset: step; }
.steps li { counter-increment: step; position: relative; padding-inline-start: 40px; }
.steps li::before { content: counter(step); position: absolute; inset: -2px auto auto 0; inline-size: 28px; line-height: 28px; border-radius: 50%; background: var(--lime); text-align: center; font-weight: 650; }
.busy { opacity: 0.6; }
</style>
