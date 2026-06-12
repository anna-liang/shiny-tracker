<script setup lang="ts">
import BaseModal from './BaseModal.vue';

const props = defineProps<{
    isModalOpen: boolean
    onClose: () => void
    onConfirm: () => void
}>()

</script>

<template>
  <BaseModal
    :isModalOpen="props.isModalOpen"
    header="Reset"
    closeText="CLOSE"
    confirmText="RESET"
    closeColour="white"
    confirmColour="red"
    closeStyle=""
    confirmStyle="ml-2"
    :onClose="props.onClose"
    :onConfirm="props.onConfirm"
  >
    <p class="text-center text-lg">Are you sure you want to reset this hunt?</p>
  </BaseModal>
</template>