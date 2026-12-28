<script setup lang="ts">
import { computed, ref } from 'vue'
import { newId } from '../logic/id'
import { formatNumber } from '../logic/numbers'
import { addProtein, dailyProtein, data, proteinOn, today } from '../store'
import AppIcon from './AppIcon.vue'
import BottomSheet from './BottomSheet.vue'
import NumberField from './NumberField.vue'

const emit = defineEmits<{ setup: [] }>()

const eaten = computed(() => proteinOn(today.value))
const share = computed(() => (dailyProtein.value ? Math.min(eaten.value / dailyProtein.value, 1) : 0))
const entries = computed(() => data.protein.filter(p => p.day === today.value))

const open = ref(false)
const grams = ref<number | null>(null)
const label = ref('')
const remember = ref(false)

function add() {
  if (!grams.value) return
  const name = label.value.trim() || 'Protein'
  addProtein(grams.value, name)
  if (remember.value) data.foods.push({ id: newId(), label: name, grams: grams.value })
  grams.value = null
  label.value = ''
  remember.value = false
}
const removeEntry = (id: string) => { data.protein = data.protein.filter(p => p.id !== id) }
const removeFood = (id: string) => { data.foods = data.foods.filter(f => f.id !== id) }
</script>

<template>
  <section class="card stack">
    <div class="between">
      <h2>Protein</h2>
      <button type="button" class="link" @click="open = true">{{ entries.length ? 'Edit' : 'Add' }}</button>
    </div>
    <div class="amount numeric">
      <strong>{{ formatNumber(eaten) }}</strong>
      <span class="muted">{{ dailyProtein ? `of ${dailyProtein} g` : 'g today' }}</span>
      <button v-if="!dailyProtein" type="button" class="link setup" @click="emit('setup')">Set your goal</button>
    </div>
    <div v-if="dailyProtein" class="track"><div class="fill" :style="{ inlineSize: `${share * 100}%` }" /></div>
    <div class="chips">
      <button v-for="food in data.foods" :key="food.id" type="button" class="chip" @click="addProtein(food.grams, food.label)">
        {{ food.label }} <span class="numeric gain">+{{ formatNumber(food.grams) }}</span>
      </button>
    </div>

    <BottomSheet v-if="open" title="Protein" @close="open = false">
      <form class="stack" @submit.prevent="add">
        <div class="pair">
          <div class="field"><label for="grams">Grams</label><NumberField id="grams" v-model="grams" /></div>
          <div class="field"><label for="food">What (optional)</label><input id="food" v-model="label" class="input" autocomplete="off"></div>
        </div>
        <label class="row check"><input v-model="remember" type="checkbox"> Keep as a quick button</label>
        <button type="submit" class="button primary wide" :disabled="!grams">Add protein</button>
      </form>
      <section v-if="entries.length" class="stack">
        <h2>Today</h2>
        <ul class="list">
          <li v-for="entry in entries" :key="entry.id" class="row entry">
            <span class="grow">{{ entry.label }}</span><span class="numeric">{{ formatNumber(entry.grams) }} g</span>
            <button type="button" class="icon-button" :aria-label="`Remove ${entry.label}`" @click="removeEntry(entry.id)"><AppIcon name="close" /></button>
          </li>
        </ul>
      </section>
      <section v-if="data.foods.length" class="stack">
        <h2>Quick buttons</h2>
        <ul class="list">
          <li v-for="food in data.foods" :key="food.id" class="row entry">
            <span class="grow">{{ food.label }}</span><span class="numeric">{{ formatNumber(food.grams) }} g</span>
            <button type="button" class="icon-button" :aria-label="`Remove ${food.label}`" @click="removeFood(food.id)"><AppIcon name="close" /></button>
          </li>
        </ul>
      </section>
    </BottomSheet>
  </section>
</template>

<style scoped>
.amount { display: flex; align-items: baseline; gap: 6px; }
.amount strong { font: 500 2.2rem/1 var(--title); }
.setup { margin-inline-start: auto; }
.track { block-size: 10px; border-radius: 5px; background: var(--sunken); overflow: hidden; }
.fill { block-size: 100%; border-radius: 5px; background: var(--ochre); transition: inline-size 0.3s; }
.gain { color: var(--muted); }
.entry { padding: 4px 6px 4px 16px; }
.check { min-block-size: 44px; }
.check input { inline-size: 20px; block-size: 20px; accent-color: var(--accent); }
</style>
