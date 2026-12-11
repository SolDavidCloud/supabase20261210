<template>
  <div class="app">
    <header v-if="user" class="topbar no-print">
      <NuxtLink to="/" class="brand"><Caduceo :size="28" /> Bitácora</NuxtLink>
      <nav>
        <NuxtLink to="/">Reporte</NuxtLink>
        <NuxtLink to="/dia/hoy">Día</NuxtLink>
        <NuxtLink v-if="rol === 'cuidador'" to="/nuevo">Nuevo</NuxtLink>
        <NuxtLink to="/paciente">Paciente</NuxtLink>
        <button class="link" @click="salir">Salir</button>
      </nav>
    </header>
    <main :class="{ ancho: $route.path === '/login' }"><NuxtPage /></main>
  </div>
</template>

<script setup lang="ts">
const { user, rol, cerrarSesion } = useAuth()
async function salir() {
  await cerrarSesion()
  await navigateTo('/login')
}
</script>
