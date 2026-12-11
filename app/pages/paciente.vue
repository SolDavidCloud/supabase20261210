<template>
  <section class="card">
    <h1>Paciente</h1>
    <p class="muted">Estos datos los captura el usuario tal como los dicta el médico. La app no los sugiere ni los cambia.</p>
    <form v-if="f" @submit.prevent="guardar">
      <label>Nombre</label><input v-model="f.nombre" :disabled="!puedeEditar" required />
      <label>Médico tratante</label><input v-model="f.medico_tratante" :disabled="!puedeEditar" />
      <label>Peso seco (kg)</label><input v-model.number="f.peso_seco_kg" type="number" step="0.1" :disabled="!puedeEditar" />
      <label>Meta de UF (ml)</label><input v-model.number="f.meta_uf_ml" type="number" :disabled="!puedeEditar" />
      <p v-if="msg">{{ msg }}</p>
      <button v-if="puedeEditar" class="block">Guardar</button>
    </form>
    <p v-else class="muted">No hay paciente registrada.</p>
    <PiePagina />
  </section>
</template>

<script setup lang="ts">
import type { Paciente } from '~/composables/usePaciente'
const { $supabase } = useNuxtApp()
const { rol } = useAuth()
const { cargar } = usePaciente()
const f = ref<Paciente | null>(null)
const msg = ref('')
const puedeEditar = computed(() => rol.value === 'cuidador')
onMounted(async () => { const p = await cargar(); f.value = p ? { ...p } : null })
async function guardar() {
  if (!f.value) return
  const { id, ...resto } = f.value
  const { error } = await $supabase.from('pacientes').update(resto).eq('id', id)
  msg.value = error ? `Error: ${error.message}` : 'Guardado.'
}
</script>
