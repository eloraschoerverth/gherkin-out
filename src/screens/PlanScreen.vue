<script setup lang="ts">
import { computed, ref } from 'vue'
import ActivityTypeSheet from '../components/ActivityTypeSheet.vue'
import AppIcon from '../components/AppIcon.vue'
import BottomSheet from '../components/BottomSheet.vue'
import ExerciseThumb from '../components/ExerciseThumb.vue'
import RoutineSheet from '../components/RoutineSheet.vue'
import { WEEKDAYS, weekdayIndex } from '../logic/dates'
import { data, describeType, today } from '../store'
import type { Planned, Routine } from '../types'

const planning = ref<number | null>(null)
const addingType = ref(false)
const routineOpen = ref<Routine | true | null>(null)

const todayIndex = computed(() => weekdayIndex(today.value))
const same = (a: Planned, b: Planned) => JSON.stringify(a) === JSON.stringify(b)
const label = (p: Planned) =>
  p.kind === 'activity' ? describeType(p.type).name : (data.routines.find(r => r.id === p.routineId)?.name ?? '')
const isPlanned = (index: number, p: Planned) => (data.week[index] ?? []).some(other => same(other, p))

function toggle(index: number, p: Planned) {
  const day = data.week[index] ?? []
  data.week[index] = isPlanned(index, p) ? day.filter(other => !same(other, p)) : [...day, p]
}
const options = computed((): Planned[] => [
  ...data.routines.map((r): Planned => ({ kind: 'routine', routineId: r.id })),
  ...data.activityTypes.map(({ id }): Planned => ({ kind: 'activity', type: id })),
])
</script>

<template>
  <main class="screen">
    <h1>Plan</h1>
    <section class="stack">
      <h2>Your week</h2>
      <ul class="list">
        <li v-for="(name, i) in WEEKDAYS" :key="name">
          <button type="button" class="list-button" @click="planning = i">
            <span class="day" :class="{ now: i === todayIndex }">{{ name.slice(0, 3) }}</span>
            <span class="grow">{{ data.week[i]?.map(label).join(', ') }}</span>
            <AppIcon name="plus" class="muted" />
          </button>
        </li>
      </ul>
    </section>

    <section class="stack">
      <div class="between"><h2>Routines</h2><button type="button" class="link" @click="routineOpen = true">New</button></div>
      <ul v-if="data.routines.length" class="list">
        <li v-for="r in data.routines" :key="r.id">
          <button type="button" class="list-button" @click="routineOpen = r">
            <ExerciseThumb v-if="r.items[0]" :exercise-id="r.items[0].exerciseId" />
            <span class="grow"><h3>{{ r.name }}</h3><span class="muted small">{{ r.items.length }} exercises</span></span>
            <AppIcon name="right" class="muted" />
          </button>
        </li>
      </ul>
      <p v-else class="muted">Group exercises you like doing together.</p>
    </section>

    <BottomSheet v-if="planning !== null" :title="WEEKDAYS[planning]!" dismissable @close="planning = null">
      <div class="chips">
        <button v-for="p in options" :key="JSON.stringify(p)" type="button" class="chip" :aria-pressed="isPlanned(planning, p)" @click="toggle(planning, p)">{{ label(p) }}</button>
        <button type="button" class="chip new" @click="addingType = true"><AppIcon name="plus" />New type</button>
      </div>
      <p class="muted small">Repeats every week. Choose nothing for a rest day.</p>
    </BottomSheet>
    <ActivityTypeSheet v-if="addingType" @close="addingType = false" @saved="addingType = false" />
    <RoutineSheet v-if="routineOpen" :routine="routineOpen === true ? undefined : routineOpen" @close="routineOpen = null" />
  </main>
</template>

<style scoped>
.day { inline-size: 40px; color: var(--muted); }
.now { color: var(--accent); font-weight: 700; }
</style>
