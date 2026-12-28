<script setup lang="ts">
import { onMounted, ref, useId } from 'vue'
import AppIcon from './AppIcon.vue'

const props = defineProps<{ title: string; /** Close on a tap outside; leave off for forms. */ dismissable?: boolean }>()
const emit = defineEmits<{ close: [] }>()

const dialog = ref<HTMLDialogElement | null>(null)
const titleId = useId()
onMounted(() => dialog.value?.showModal())

function closeOutside(event: MouseEvent) {
  if (!props.dismissable || event.target !== dialog.value) return
  if (event.clientY < dialog.value!.getBoundingClientRect().top) dialog.value!.close()
}
</script>

<template>
  <dialog ref="dialog" class="sheet" :aria-labelledby="titleId" @click="closeOutside" @close.self="emit('close')">
    <header class="between">
      <h1 :id="titleId" tabindex="-1" autofocus>{{ title }}</h1>
      <button type="button" class="icon-button" aria-label="Close" @click="dialog?.close()"><AppIcon name="close" /></button>
    </header>
    <div class="content"><slot /></div>
  </dialog>
</template>

<style scoped>
.sheet {
  inline-size: 100%; max-inline-size: 480px; margin: auto auto 0; padding: 0; border: 0;
  max-block-size: calc(100dvh - var(--safe-top) - 20px);
  border-radius: 28px 28px 0 0; background: var(--page); color: var(--ink);
  overflow-y: auto; overscroll-behavior: contain;
}
.sheet::backdrop { background: rgb(23 33 31 / 0.4); overflow: hidden; overscroll-behavior: contain; }
header { position: sticky; inset-block-start: 0; z-index: 1; padding: 14px 10px 10px 20px; background: var(--page); }
h1 { font-size: 1.4rem; outline: none; }
.content { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; padding: 6px 20px calc(var(--safe-bottom) + 24px); }
@media (prefers-reduced-motion: no-preference) {
  .sheet[open] { animation: rise 0.28s cubic-bezier(0.2, 0.8, 0.2, 1); }
  @keyframes rise { from { transform: translateY(60px); opacity: 0; } }
}
</style>
