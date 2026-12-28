<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { COLOURS } from '../data/labels'
import { usuallyVigorous } from '../logic/activity'
import { data, removeActivityType, saveActivityType } from '../store'
import type { ActivityType } from '../types'
import BottomSheet from './BottomSheet.vue'

const props = defineProps<{ type?: ActivityType }>()
const emit = defineEmits<{ close: []; saved: [id: string] }>()

const form = reactive({
  name: props.type?.name ?? '',
  colour: props.type?.colour ?? COLOURS.find(c => !data.activityTypes.some(t => t.colour === c.value))?.value ?? COLOURS[0].value,
  vigorous: props.type?.vigorous ?? false,
})
watch(() => form.name, name => { if (!props.type) form.vigorous = usuallyVigorous(name) })
const tried = ref(false)
const problem = computed(() => {
  const name = form.name.trim().toLowerCase()
  if (!name) return 'Give it a name.'
  return data.activityTypes.some(t => t.id !== props.type?.id && t.name.toLowerCase() === name) ? 'You already have this one.' : ''
})

function save() {
  tried.value = true
  if (problem.value) return
  emit('saved', saveActivityType({ id: props.type?.id, name: form.name.trim(), colour: form.colour, vigorous: form.vigorous }))
}
function remove() {
  if (!props.type || !confirm(`Delete ${props.type.name}? Your logged workouts stay.`)) return
  removeActivityType(props.type.id)
  emit('close')
}
</script>

<template>
  <BottomSheet :title="type ? 'Edit type' : 'New workout type'" @close="emit('close')">
    <form class="stack form" @submit.prevent.stop="save">
      <div class="field">
        <label for="type-name">Name</label>
        <input id="type-name" v-model="form.name" class="input" maxlength="24" autocomplete="off" :aria-invalid="tried && !!problem">
        <p v-if="tried && problem" class="error" role="alert">{{ problem }}</p>
      </div>
      <fieldset>
        <legend>Colour</legend>
        <div class="colours">
          <label v-for="c in COLOURS" :key="c.value" :style="{ background: c.value }"><input v-model="form.colour" type="radio" name="colour" :value="c.value"><span class="visually-hidden">{{ c.name }}</span></label>
        </div>
      </fieldset>
      <fieldset>
        <legend>Intensity</legend>
        <div class="chips">
          <label class="chip"><input v-model="form.vigorous" type="radio" name="intensity" :value="false">Moderate</label>
          <label class="chip"><input v-model="form.vigorous" type="radio" name="intensity" :value="true">High, counts double</label>
        </div>
      </fieldset>
      <button type="submit" class="button primary wide">Save type</button>
      <button v-if="type" type="button" class="link danger" @click="remove">Delete type</button>
    </form>
  </BottomSheet>
</template>

<style scoped>
.form { gap: 20px; }
.colours { display: flex; flex-wrap: wrap; gap: 12px; }
.colours label { inline-size: 44px; block-size: 44px; border-radius: 50%; border: 4px solid var(--page); }
.colours label:has(:checked) { box-shadow: 0 0 0 3px var(--ink); }
.colours label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 4px; }
.colours input { position: absolute; opacity: 0; }
</style>
