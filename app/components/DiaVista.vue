<template>
  <section>
    <p v-if="paciente" class="muted">{{ paciente.nombre }}</p>
    <div class="row no-print">
      <button class="sec" @click="ir(sumarDias(fecha, -1))">‹ Anterior</button>
      <input type="date" :value="fecha" @change="ir(($event.target as HTMLInputElement).value)" />
      <button class="sec" @click="ir(sumarDias(fecha, 1))">Siguiente ›</button>
    </div>
    <NuxtLink v-if="rol === 'cuidador'" :to="`/nuevo?fecha=${fecha}`" class="btn block no-print">+ Nuevo recambio</NuxtLink>

    <p v-if="cargando" class="muted">Cargando...</p>
    <p v-else-if="!filas.length" class="muted">No hay registros este día.</p>

    <div v-for="r in filas" :key="r.id" class="card">
      <strong>{{ r.es_drenado_final ? 'Drenado final' : `Recambio ${r.numero}` }}</strong>
      <span v-if="r.hora" class="muted"> · {{ r.hora.slice(0, 5) }}</span>
      <span v-if="r.senal_alarma" class="badge">ALARMA</span>
      <div>Solución: {{ fmt(r.solucion) }} {{ r.concentracion ?? '' }}</div>
      <div>Infundido: {{ fmt(r.vol_infundido_ml, ' ml') }} · Permanencia: {{ fmt(r.permanencia_min, ' min') }}</div>
      <div v-if="r.numero !== 1">Drenado: {{ fmt(r.vol_drenado_ml, ' ml') }} · <strong>UF: {{ fmt(r.uf_ml, ' ml') }}</strong> · Líquido: {{ r.aspecto ?? 'sin dato' }}</div>
      <div>Peso: {{ fmt(r.peso_antes_kg) }} / {{ fmt(r.peso_despues_kg, ' kg') }} · PA: {{ r.pa_sistolica ?? '?' }}/{{ r.pa_diastolica ?? '?' }}</div>
      <div>Glucosa: {{ fmt(r.glucosa) }} · Insulina: {{ fmt(r.insulina_ui, ' UI') }}</div>
      <div v-if="r.es_drenado_final">Orina 24 h: {{ fmt(r.orina_24h_ml, ' ml') }} · Ingesta: {{ fmt(r.ingesta_ml, ' ml') }}</div>
      <div v-if="r.sintomas?.length">Síntomas: {{ r.sintomas.join(', ') }}</div>
      <div v-if="r.incidencias">Incidencias: {{ r.incidencias }}</div>
      <div v-if="r.notas_doctor">Nota para el doctor: {{ r.notas_doctor }}</div>
      <div v-if="r.nota_medido_estimado" class="muted">Medido/estimado: {{ r.nota_medido_estimado }}</div>
    </div>

    <div v-if="filas.length" class="card"><strong>UF del día: {{ fmt(ufDia, ' ml') }}</strong></div>
    <PiePagina />
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{ fecha: string }>()
const { $supabase } = useNuxtApp()
const { rol } = useAuth()
const { paciente, cargar } = usePaciente()
const filas = ref<any[]>([])
const cargando = ref(true)

const ufDia = computed(() => ufDelDia(filas.value.map((r) => r.uf_ml)))
const ir = (f: string) => f && navigateTo(`/dia/${f}`)

async function leer() {
  cargando.value = true
  const { data } = await $supabase.from('recambios').select('*').eq('fecha', props.fecha).order('hora')
  // Recambios 1..4 en orden y el drenado final al ultimo
  filas.value = (data ?? []).sort((a, b) => (a.numero ?? 99) - (b.numero ?? 99))
  cargando.value = false
}
onMounted(() => { cargar(); leer() })
watch(() => props.fecha, leer)
</script>
