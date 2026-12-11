<template>
  <div class="alarma" role="alert">
    <strong>⚠ Señal de alarma</strong>
    <ul><li v-for="m in motivos" :key="m">{{ m }}</li></ul>
    <p>{{ MENSAJE_ALARMA }}</p>
    <p v-if="urgencias"><strong>Dolor en el pecho: vaya a urgencias.</strong></p>
  </div>
</template>

<script setup lang="ts">
defineProps<{ motivos: string[]; urgencias?: boolean }>()
</script>
