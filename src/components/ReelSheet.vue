<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { newId } from '../logic/id'
import { readReelAnswer, reelRequest, type ImportedExercise } from '../logic/reelImport'
import { cleanReelUrl } from '../logic/reels'
import { allExercises, data, exerciseName } from '../store'
import type { Reel } from '../types'
import AppIcon from './AppIcon.vue'
import BottomSheet from './BottomSheet.vue'
import ExercisePicker from './ExercisePicker.vue'

const props = defineProps<{ reel?: Reel }>()
const emit = defineEmits<{ close: [] }>()

const form = reactive({
  url: props.reel?.url ?? '',
  title: props.reel?.title ?? '',
  exerciseIds: [...(props.reel?.exerciseIds ?? [])],
  asRoutine: !props.reel,
})
const invalid = ref(false)
const picking = ref(false)

/* Reading the reel with Claude */
const request = computed(() => reelRequest(cleanReelUrl(form.url) ?? '', allExercises.value))
const copyState = ref<'idle' | 'copied' | 'manual'>('idle')
const answer = ref('')
const unreadable = ref(false)
const found = ref<ImportedExercise[]>([])

async function copyRequest() {
  try {
    await navigator.clipboard.writeText(request.value)
    copyState.value = 'copied'
  } catch {
    copyState.value = 'manual'
  }
}
function readAnswer() {
  const result = readReelAnswer(answer.value, allExercises.value)
  unreadable.value = answer.value.trim() !== '' && !result
  if (!result) return
  found.value = result.exercises
  form.exerciseIds = form.exerciseIds.filter(id => !result.exercises.some(e => e.exerciseId === id))
  if (!form.title) form.title = result.title
  answer.value = ''
}

const total = computed(() => found.value.length + form.exerciseIds.length)
const knownIds = computed({
  get: () => [...found.value.flatMap(e => e.exerciseId ?? []), ...form.exerciseIds],
  set: ids => {
    found.value = found.value.filter(e => e.exerciseId === null || ids.includes(e.exerciseId))
    form.exerciseIds = ids.filter(id => !found.value.some(e => e.exerciseId === id))
  },
})

function addToLibrary(item: ImportedExercise) {
  const id = newId()
  data.customExercises.push({
    id, name: item.name, muscle: item.muscle, secondary: item.secondary, steps: item.steps,
    timed: item.timed, equipment: 'From a reel', summary: '', custom: true,
  })
  return id
}
function save() {
  const url = cleanReelUrl(form.url)
  invalid.value = url === null
  if (!url) return
  const title = form.title.trim() || 'Reel'
  const items = [
    ...found.value.map(e => ({ exerciseId: e.exerciseId ?? addToLibrary(e), sets: e.sets, reps: e.reps })),
    ...form.exerciseIds.map(exerciseId => ({ exerciseId, sets: 3 })),
  ]
  const reel: Reel = { id: props.reel?.id ?? newId(), url, title, exerciseIds: items.map(i => i.exerciseId) }
  const index = data.reels.findIndex(r => r.id === reel.id)
  if (index === -1) data.reels.unshift(reel)
  else data.reels[index] = reel
  if (form.asRoutine && items.length) data.routines.push({ id: newId(), name: title, items })
  emit('close')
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

      <section class="card stack">
        <h2>Let Claude find the exercises</h2>
        <ol class="steps">
          <li>Take screenshots of the reel, one per exercise.</li>
          <li>Copy the request, open Claude, paste it and add your screenshots.</li>
          <li>Copy Claude's answer and paste it below.</li>
        </ol>
        <div class="pair">
          <button type="button" class="button" @click="copyRequest">{{ copyState === 'copied' ? 'Copied' : 'Copy request' }}</button>
          <a class="button" href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">Open Claude</a>
        </div>
        <div v-if="copyState === 'manual'" class="field">
          <label for="request">Copy this text yourself</label>
          <textarea id="request" class="input request" readonly :value="request" @focus="($event.target as HTMLTextAreaElement).select()" />
        </div>
        <div class="field">
          <label for="answer">Claude's answer</label>
          <textarea id="answer" v-model="answer" class="input answer" autocomplete="off" spellcheck="false" :aria-invalid="unreadable" @input="readAnswer" />
          <p v-if="unreadable" class="error" role="alert">No exercises found in that. Copy the whole answer, including the code block.</p>
        </div>
      </section>

      <section class="stack">
        <h2>Exercises{{ total ? ` (${total})` : '' }}</h2>
        <ul v-if="total" class="list">
          <li v-for="(e, i) in found" :key="e.name" class="row item">
            <span class="grow"><h3>{{ e.name }}</h3><span class="muted small numeric">{{ e.sets }} sets<template v-if="e.reps"> × {{ e.reps }}{{ e.timed ? ' s' : '' }}</template><template v-if="!e.exerciseId"> · new, will be added</template></span></span>
            <button type="button" class="icon-button" :aria-label="`Remove ${e.name}`" @click="found.splice(i, 1)"><AppIcon name="close" /></button>
          </li>
          <li v-for="(id, i) in form.exerciseIds" :key="id" class="row item">
            <h3 class="grow">{{ exerciseName(id) }}</h3>
            <button type="button" class="icon-button" :aria-label="`Remove ${exerciseName(id)}`" @click="form.exerciseIds.splice(i, 1)"><AppIcon name="close" /></button>
          </li>
        </ul>
        <button type="button" class="button wide" @click="picking = true"><AppIcon name="plus" />Choose myself</button>
      </section>

      <div class="field"><label for="reel-title">Name</label><input id="reel-title" v-model="form.title" class="input" autocomplete="off" placeholder="Glute routine"></div>
      <label class="row check"><input v-model="form.asRoutine" type="checkbox"> Also save as a routine</label>
      <button type="submit" class="button primary wide">Save reel</button>
      <button v-if="reel" type="button" class="link danger" @click="remove">Delete reel</button>
    </form>
    <ExercisePicker v-if="picking" v-model="knownIds" @close="picking = false" />
  </BottomSheet>
</template>

<style scoped>
.form { gap: 22px; }
.steps { display: grid; gap: 6px; padding-inline-start: 20px; list-style: decimal; }
.steps li::marker { color: var(--accent); font-weight: 600; }
.request, .answer { block-size: 88px; field-sizing: fixed; resize: none; }
.item { padding: 8px 6px 8px 16px; min-block-size: 56px; }
</style>
