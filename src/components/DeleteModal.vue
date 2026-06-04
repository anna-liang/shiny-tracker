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
    header="Delete Hunt"
    closeText="CLOSE"
    confirmText="DELETE"
    closeColour="red"
    confirmColour="green"
    closeStyle="w-1/3 mb-4"
    confirmStyle="ml-2 w-1/3 mb-4"
    :onClose="props.onClose"
    :onConfirm="props.onConfirm"
  >
    <p class="text-center text-lg">Are you sure you want to delete this hunt?</p>
  </BaseModal>
</template>