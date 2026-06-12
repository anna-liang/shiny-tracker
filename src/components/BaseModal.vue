<script setup lang="ts">
import { computed } from 'vue';
import Dialog from 'primevue/dialog';


const props = defineProps<{
    isModalOpen: boolean
    header: string
    closeText: string
    confirmText: string
    closeColour: string
    confirmColour: string
    closeStyle: string
    confirmStyle: string
    onClose: () => void
    onConfirm: () => void
}>()

const emit = defineEmits(['update:isModalOpen'])

// Create a proxy variable that reads the prop but emits the change
const modalState = computed({
  get: () => props.isModalOpen,
  set: (value) => emit('update:isModalOpen', value)
})

</script>

<template>
  <Dialog v-model:visible="modalState" modal :header="props.header" :style="{ width: '50vw' }">
    <template #container="">
      <div class="flex flex-col justify-center items-center h-48 mx-8">
        <slot />
        <div class="flex justify-center mt-6">
          <v-btn @click="props.onClose" variant="outlined" :color="props.closeColour" :class="props.closeStyle">
            {{ props.closeText }}
          </v-btn>
          <v-btn @click="props.onConfirm" variant="outlined" :color="props.confirmColour" :class="props.confirmStyle">
            {{ props.confirmText }}
          </v-btn>
        </div>
    </div>
    </template>
  </Dialog>
</template>
