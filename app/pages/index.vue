<template>
  <section>
    <div class="no-print card">
      <h1>Reporte</h1>
      <NuxtLink v-if="rol === 'cuidador'" to="/nuevo" class="btn block nuevo">+ Registrar nuevo recambio</NuxtLink>
      <NuxtLink to="/dia/hoy" class="btn block sec">Ver el día de hoy</NuxtLink>
      <div class="row">
        <button class="sec" @click="rango(7)">Semanal</button>
        <button class="sec" @click="rango(30)">Mensual</button>
      </div>
      <div class="row">
        <div><label>Desde</label><input v-model="desde" type="date" @change="leer" /></div>
        <div><label>Hasta</label><input v-model="hasta" type="date" @change="leer" /></div>
      </div>
      <button class="block" @click="imprimir">Imprimir / guardar PDF</button>
    </div>

    <h2>Reporte de {{ desde }} a {{ hasta }}</h2>
    <p><strong>Paciente: {{ paciente?.nombre ?? 'sin dato' }}</strong>
      <template v-if="paciente?.medico_tratante"> · Médico: {{ paciente.medico_tratante }}</template></p>
    <p v-if="paciente && (paciente.peso_seco_kg != null || paciente.meta_uf_ml != null)" class="muted">
      Peso seco: {{ fmt(paciente.peso_seco_kg, ' kg') }} · Meta de UF: {{ fmt(paciente.meta_uf_ml, ' ml') }}
    </p>

    <p v-if="cargando" class="muted">Cargando...</p>
    <template v-else-if="dias.length">
      <Grafica titulo="UF diaria (ml)" tipo="barras" :puntos="dias.map((d) => ({ etiqueta: d.fecha.slice(5), valor: d.uf }))" />
      <Grafica titulo="Peso (kg)" tipo="linea" :puntos="dias.map((d) => ({ etiqueta: d.fecha.slice(5), valor: d.peso }))" />

      <table>
        <thead><tr><th>Día</th><th>UF</th><th>Peso</th><th>PA</th><th>Gluc.</th><th>Orina</th><th>Ingesta</th></tr></thead>
        <tbody>
          <tr v-for="d in dias" :key="d.fecha">
            <td>{{ d.fecha.slice(5) }}<span v-if="d.alarma" class="badge">!</span></td>
            <td>{{ fmt(d.uf) }}</td><td>{{ fmt(d.peso) }}</td><td>{{ d.pa ?? 'sin dato' }}</td>
            <td>{{ d.glucosa ?? 'sin dato' }}</td><td>{{ fmt(d.orina) }}</td><td>{{ fmt(d.ingesta) }}</td>
          </tr>
        </tbody>
      </table>
      <p class="muted">UF en ml; peso en kg (último del día); PA y glucosa muestran los valores registrados.</p>

      <h3>Datos faltantes</h3>
      <p v-if="!faltantes.length">No faltan datos en los días con registro.</p>
      <ul v-else><li v-for="x in faltantes" :key="x">{{ x }}</li></ul>
    </template>
    <p v-else class="muted">No hay registros en este rango.</p>

    <PiePagina />
  </section>
</template>

<script setup lang="ts">
const { $supabase } = useNuxtApp()
const { rol } = useAuth()
const { paciente, cargar } = usePaciente()
const hasta = ref(hoyISO())
const desde = ref(sumarDias(hoyISO(), -6))
const filas = ref<any[]>([])
const cargando = ref(true)

function rango(dias: number) { hasta.value = hoyISO(); desde.value = sumarDias(hasta.value, -(dias - 1)); leer() }
const imprimir = () => window.print()

async function leer() {
  cargando.value = true
  const { data } = await $supabase.from('recambios').select('*').gte('fecha', desde.value).lte('fecha', hasta.value).order('fecha').order('hora')
  filas.value = data ?? []
  cargando.value = false
}

const dias = computed(() => {
  const porDia = new Map<string, any[]>()
  for (const r of filas.value) porDia.set(r.fecha, [...(porDia.get(r.fecha) ?? []), r])
  return [...porDia.entries()].map(([fecha, rs]) => {
    const pesos = rs.flatMap((r) => [r.peso_antes_kg, r.peso_despues_kg]).filter((v) => v != null)
    const pas = rs.filter((r) => r.pa_sistolica != null && r.pa_diastolica != null).map((r) => `${r.pa_sistolica}/${r.pa_diastolica}`)
    const glu = rs.map((r) => r.glucosa).filter((v) => v != null)
    const final = rs.find((r) => r.es_drenado_final)
    return {
      fecha, rs,
      uf: ufDelDia(rs.map((r) => r.uf_ml)),
      peso: pesos.length ? Number(pesos[pesos.length - 1]) : null,
      pa: pas.length ? pas.join(' · ') : null,
      glucosa: glu.length ? glu.join(' · ') : null,
      orina: final?.orina_24h_ml ?? null,
      ingesta: final?.ingesta_ml ?? null,
      alarma: rs.some((r) => r.senal_alarma),
    }
  })
})

const faltantes = computed(() => {
  const out: string[] = []
  for (const d of dias.value) {
    const nums = new Set(d.rs.map((r) => r.numero).filter((n) => n != null))
    const falta = [1, 2, 3, 4].filter((n) => !nums.has(n))
    if (falta.length) out.push(`${d.fecha}: falta el recambio ${falta.join(', ')}`)
    if (!d.rs.some((r) => r.es_drenado_final)) out.push(`${d.fecha}: falta el drenado final`)
    if (d.peso == null) out.push(`${d.fecha}: sin peso`)
    if (d.pa == null) out.push(`${d.fecha}: sin presión arterial`)
    if (d.rs.some((r) => r.es_drenado_final)) {
      if (d.orina == null) out.push(`${d.fecha}: sin orina de 24 h`)
      if (d.ingesta == null) out.push(`${d.fecha}: sin ingesta de líquidos`)
    }
  }
  return out
})

onMounted(() => { cargar(); leer() })
</script>
