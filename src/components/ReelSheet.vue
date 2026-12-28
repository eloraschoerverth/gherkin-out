<script setup lang="ts">
import { reactive, ref } from 'vue'
import { newId } from '../logic/id'
import { cleanReelUrl } from '../logic/reels'
import { data, exerciseName } from '../store'
import type { Reel } from '../types'
import AppIcon from './AppIcon.vue'
import BottomSheet from './BottomSheet.vue'
import ExercisePicker from './ExercisePicker.vue'

const props = defineProps<{ reel?: Reel }>()
const emit = defineEmits<{ close: [] }>()

const form = reactive({ url: props.reel?.url ?? '', title: props.reel?.title ?? '', exerciseIds: [...(props.reel?.exerciseIds ?? [])] })
const invalid = ref(false)
const picking = ref(false)
const routineSaved = ref(false)

function save() {
  const url = cleanReelUrl(form.url)
  invalid.value = url === null
  if (!url) return
  const reel: Reel = { id: props.reel?.id ?? newId(), url, title: form.title.trim() || 'Reel', exerciseIds: form.exerciseIds }
  const index = data.reels.findIndex(r => r.id === reel.id)
  if (index === -1) data.reels.unshift(reel)
  else data.reels[index] = reel
  emit('close')
}
function saveRoutine() {
  data.routines.push({ id: newId(), name: form.title.trim() || 'From reel', items: form.exerciseIds.map(exerciseId => ({ exerciseId, sets: 3 })) })
  routineSaved.value = true
}
function remove() {
  if (!confirm('Delete this reel from your list?')) return
  data.reels = data.reels.filter(r => r.id !== props.reel?.id)
  emit('close')
}
</script>

<template>
  <BottomSheet :title="reel ? 'Edit reel' : 'Add reel'" @close="emit('close')">
    <form class="stack form" @submit.prevent="save">
      <div class="field">
        <label for="reel-url">Instagram link</label>
        <input id="reel-url" v-model="form.url" class="input" type="text" inputmode="url" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Paste it here" :aria-invalid="invalid" @input="invalid = false">
        <p v-if="invalid" class="error" role="alert">That doesn't look like an Instagram reel or post. In Instagram, tap Share, then Copy link.</p>
      </div>
      <div class="field"><label for="reel-title">Name</label><input id="reel-title" v-model="form.title" class="input" autocomplete="off" placeholder="Glute routine"></div>
      <div class="field">
        <span class="muted small">Exercises in it</span>
        <div class="chips">
          <span v-for="id in form.exerciseIds" :key="id" class="chip">{{ exerciseName(id) }}</span>
          <button type="button" class="chip add" @click="picking = true"><AppIcon name="plus" />{{ form.exerciseIds.length ? 'Change' : 'Choose' }}</button>
        </div>
      </div>
      <button type="submit" class="button primary wide">Save reel</button>
      <button v-if="form.exerciseIds.length" type="button" class="button wide" :disabled="routineSaved" @click="saveRoutine">{{ routineSaved ? 'Added to your routines' : 'Make it a routine' }}</button>
      <button v-if="reel" type="button" class="link danger" @click="remove">Delete reel</button>
    </form>
    <ExercisePicker v-if="picking" v-model="form.exerciseIds" @close="picking = false" />
  </BottomSheet>
</template>

<style scoped>
.form { gap: 20px; }
.add { color: var(--accent); font-weight: 600; }
</style>
