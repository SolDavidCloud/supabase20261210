<template><DiaVista :fecha="fecha" /></template>

<script setup lang="ts">
const route = useRoute()
const fecha = computed(() => (String(route.params.fecha) === 'hoy' ? hoyISO() : String(route.params.fecha)))
</script>
