<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import ActivitySheet from '../components/ActivitySheet.vue'
import AppIcon from '../components/AppIcon.vue'
import BottomSheet from '../components/BottomSheet.vue'
import ExerciseThumb from '../components/ExerciseThumb.vue'
import MinutesCard from '../components/MinutesCard.vue'
import MuscleCard from '../components/MuscleCard.vue'
import ProteinCard from '../components/ProteinCard.vue'
import SettingsSheet from '../components/SettingsSheet.vue'
import WeekStrip from '../components/WeekStrip.vue'
import WorkoutRow from '../components/WorkoutRow.vue'
import PickleHead from '../figure/PickleHead.vue'
import { weekdayIndex } from '../logic/dates'
import { weekHeadline } from '../logic/week'
import { data, describeType, heroVisible, mood, reaction, startWorkout, today, weekStatus, workoutsOn } from '../store'
import type { Routine, WorkoutType } from '../types'

const emit = defineEmits<{ openWorkout: []; openProgress: [] }>()

const settingsOpen = ref(false)
const choosing = ref(false)
const logging = ref<WorkoutType | true | null>(null)

const doneToday = computed(() => workoutsOn(today.value))
const planned = computed(() => data.week[weekdayIndex(today.value)] ?? [])
const openRoutines = computed(() => planned.value
  .flatMap(p => (p.kind === 'routine' ? data.routines.filter(r => r.id === p.routineId) : []))
  .filter(r => !doneToday.value.some(w => w.title === r.name)))
const openActivities = computed(() => planned.value
  .flatMap(p => (p.kind === 'activity' ? [p.type] : []))
  .filter(type => !doneToday.value.some(w => w.type === type)))
const nextRoutine = computed(() => openRoutines.value[0])

const banner = ref<HTMLElement | null>(null)
const observer = new IntersectionObserver(([entry]) => { heroVisible.value = entry?.isIntersecting ?? false }, { threshold: 0.5 })
onMounted(() => { if (banner.value) observer.observe(banner.value) })
onUnmounted(() => { observer.disconnect(); heroVisible.value = false })

const hero = computed(() => {
  if (reaction.value) return { title: reaction.value.text, note: '' }
  if (data.active) return { title: 'Keep going!', note: `${data.active.title} in progress` }
  if (nextRoutine.value) return { title: `${nextRoutine.value.name} today`, note: `${nextRoutine.value.items.length} ${nextRoutine.value.items.length === 1 ? 'exercise' : 'exercises'}` }
  const plan = openActivities.value[0]
  if (plan) return { title: `${describeType(plan).name} today`, note: 'Or lift something' }
  const minutes = doneToday.value.reduce((sum, w) => sum + w.minutes, 0)
  if (doneToday.value.length) return { title: 'Nice work today', note: `${minutes} minutes done` }
  return weekStatus.value.minutes ? { title: 'Ready when you are', note: '' } : { title: 'Wake me up with a workout', note: '' }
})

function start(routine?: Routine) {
  choosing.value = false
  startWorkout(routine)
  emit('openWorkout')
}
</script>

<template>
  <main class="screen">
    <header class="between">
      <h1>{{ weekHeadline(weekStatus) }}</h1>
      <button type="button" class="icon-button" aria-label="Settings" @click="settingsOpen = true"><AppIcon name="settings" /></button>
    </header>
    <WeekStrip />

    <section ref="banner" class="hero">
      <div class="intro">
        <h2>{{ hero.title }}</h2>
        <p v-if="hero.note">{{ hero.note }}</p>
      </div>
      <PickleHead class="mascot" :mood="mood" />
      <div class="actions">
        <button v-if="data.active" type="button" class="button primary wide" @click="emit('openWorkout')">Continue</button>
        <button v-else-if="nextRoutine" type="button" class="button primary wide" @click="start(nextRoutine)">Start</button>
        <button v-else type="button" class="button primary wide" @click="choosing = true">Start workout</button>
      </div>
    </section>
    <div v-if="!data.active" class="more">
      <button v-for="type in openActivities" :key="type" type="button" class="button" @click="logging = type">Log {{ describeType(type).name.toLowerCase() }}</button>
      <button v-if="nextRoutine" type="button" class="button" @click="choosing = true">Other weights</button>
      <button type="button" class="button" @click="logging = true"><AppIcon name="plus" />Log activity</button>
    </div>

    <ul v-if="doneToday.length" class="list">
      <WorkoutRow v-for="w in doneToday" :key="w.id" :workout="w" />
    </ul>

    <MinutesCard @setup="settingsOpen = true" />
    <ProteinCard @setup="settingsOpen = true" />

    <MuscleCard @open="emit('openProgress')" />

    <BottomSheet v-if="choosing" title="Start weights" dismissable @close="choosing = false">
      <ul class="list">
        <li v-for="r in data.routines" :key="r.id">
          <button type="button" class="list-button" @click="start(r)">
            <ExerciseThumb v-if="r.items[0]" :exercise-id="r.items[0].exerciseId" />
            <span class="grow"><h3>{{ r.name }}</h3><span class="muted small">{{ r.items.length }} exercises</span></span>
          </button>
        </li>
      </ul>
      <button type="button" class="button wide" @click="start()">Start empty</button>
    </BottomSheet>
    <ActivitySheet v-if="logging" :type="logging === true ? undefined : logging" @close="logging = null" @saved="logging = null" />
    <SettingsSheet v-if="settingsOpen" @close="settingsOpen = false" />
  </main>
</template>

<style scoped>
h1 { max-inline-size: 9em; }
.hero { position: relative; display: grid; align-content: space-between; gap: 16px; min-block-size: 316px; padding: 24px 20px 20px; border-radius: 28px; background: var(--lime); overflow: hidden; }
.intro { max-inline-size: 45%; }
.hero h2 { font-size: 1.875rem; line-height: 1.04; letter-spacing: -0.045em; }
.hero p { margin-block-start: 10px; font-size: 0.9375rem; }
/* Peeks out from behind the button. */
.mascot { position: absolute; inset: 22px 4px auto auto; inline-size: 204px; }
.actions { position: relative; }
.more { display: flex; flex-wrap: wrap; gap: 8px; }
.more .button { flex: 1 1 40%; background: var(--surface); }
</style>
