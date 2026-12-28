<script setup lang="ts">
import { computed } from 'vue'
import { formatDay } from '../logic/dates'
import { data, thisWeek, today, workoutsOn } from '../store'

const days = computed(() => thisWeek.value.map((day, i) => ({
  day,
  state: workoutsOn(day).length ? 'done' : data.week[i]?.length && day >= today.value ? 'planned' : 'none',
})))
</script>

<template>
  <ol class="strip">
    <li v-for="d in days" :key="d.day" :class="[d.state, { today: d.day === today }]" :aria-current="d.day === today ? 'date' : undefined">
      <span aria-hidden="true">{{ formatDay(d.day, { weekday: 'short' }) }}</span>
      <span class="date numeric" aria-hidden="true">{{ formatDay(d.day, { day: 'numeric' }) }}</span>
      <span class="visually-hidden">{{ formatDay(d.day, { weekday: 'long', day: 'numeric', month: 'long' }) }}{{ d.state === 'none' ? '' : `, ${d.state}` }}</span>
    </li>
  </ol>
</template>

<style scoped>
.strip { display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; font-size: 0.75rem; color: var(--muted); }
li { display: grid; justify-items: center; gap: 6px; }
.date { inline-size: 40px; block-size: 40px; display: grid; place-items: center; border-radius: 50%; border: 2px solid transparent; font-size: 1rem; font-weight: 550; color: var(--ink); }
.planned .date { border: 2px dashed #a7ad9e; }
.done .date { background: var(--lime); }
.today { color: var(--ink); font-weight: 650; }
.today .date { border: 2px solid var(--ink); }
</style>
