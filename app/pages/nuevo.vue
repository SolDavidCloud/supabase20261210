<template>
  <section>
    <!-- Resultado tras guardar -->
    <div v-if="guardado" class="card">
      <p><strong>Registro guardado.</strong></p>
      <AlarmaBanner v-if="alarma.alarma" :motivos="alarma.motivos" :urgencias="alarma.urgencias" />
      <button class="block" @click="navigateTo('/')">Continuar</button>
    </div>

    <form v-else class="card" @submit.prevent="revisar">
      <h1>Nuevo recambio</h1>
      <div class="row">
        <div><label>Fecha</label><input v-model="f.fecha" type="date" required /></div>
        <div><label>Hora</label><input v-model="f.hora" type="time" /></div>
      </div>
      <label>Recambio</label>
      <select v-model="f.tipo">
        <option v-for="n in 4" :key="n" :value="String(n)">Recambio {{ n }}</option>
        <option value="final">Drenado final</option>
      </select>
      <p v-if="duplicado" class="error">Ya existe este recambio para esa fecha. Edítalo o elige otro.</p>

      <template v-if="f.tipo !== 'final'">
        <label>Solución</label><input v-model="f.solucion" />
        <label>Concentración</label><input v-model="f.concentracion" />
        <div class="row">
          <div><label>Infundido (ml)</label><input v-model="f.vol_infundido_ml" type="number" inputmode="numeric" /></div>
          <div><label>Permanencia (min)</label><input v-model="f.permanencia_min" type="number" inputmode="numeric" /></div>
        </div>
      </template>

      <template v-if="f.tipo !== '1'">
        <label>Drenado (ml)</label><input v-model="f.vol_drenado_ml" type="number" inputmode="numeric" />
        <p class="muted">
          Infundido en el recambio anterior: {{ fmt(infundidoAnterior, ' ml') }} ·
          <strong>UF: {{ fmt(uf, ' ml') }}</strong>
        </p>
        <label>Aspecto del líquido drenado</label>
        <select v-model="f.aspecto">
          <option value="">sin dato</option><option value="claro">Claro</option>
          <option value="turbio">Turbio</option><option value="con_sangre">Con sangre</option>
        </select>
      </template>
      <p v-else class="muted">El recambio 1 es solo de infusión: sin drenado ni UF.</p>

      <div class="row">
        <div><label>Peso antes (kg)</label><input v-model="f.peso_antes_kg" type="number" step="0.1" inputmode="decimal" /></div>
        <div><label>Peso después (kg)</label><input v-model="f.peso_despues_kg" type="number" step="0.1" inputmode="decimal" /></div>
      </div>
      <div class="row">
        <div><label>Sistólica</label><input v-model="f.pa_sistolica" type="number" inputmode="numeric" /></div>
        <div><label>Diastólica</label><input v-model="f.pa_diastolica" type="number" inputmode="numeric" /></div>
      </div>
      <div class="row">
        <div><label>Glucosa (opcional)</label><input v-model="f.glucosa" type="number" step="0.1" inputmode="decimal" /></div>
        <div><label>Insulina UI (opcional)</label><input v-model="f.insulina_ui" type="number" step="0.5" inputmode="decimal" /></div>
      </div>

      <template v-if="f.tipo === 'final'">
        <div class="row">
          <div><label>Orina 24 h (ml)</label><input v-model="f.orina_24h_ml" type="number" inputmode="numeric" /></div>
          <div><label>Ingesta de líquidos (ml)</label><input v-model="f.ingesta_ml" type="number" inputmode="numeric" /></div>
        </div>
      </template>

      <label>Síntomas</label>
      <label v-for="s in SINTOMAS" :key="s.id" class="check">
        <input v-model="f.sintomas" type="checkbox" :value="s.id" />{{ s.etiqueta }}
      </label>
      <label>Incidencias</label><textarea v-model="f.incidencias" rows="2" />
      <label>Notas para el doctor</label><textarea v-model="f.notas_doctor" rows="2" />
      <label>¿Qué valores son medidos y cuáles estimados?</label><textarea v-model="f.nota_medido_estimado" rows="2" />

      <AlarmaBanner v-if="alarma.alarma" :motivos="alarma.motivos" :urgencias="alarma.urgencias" />
      <p v-if="error" class="error">{{ error }}</p>
      <button class="block" :disabled="duplicado">Revisar y guardar</button>
    </form>

    <!-- Confirmacion antes de guardar -->
    <div v-if="confirmando" class="modal"><div>
      <h2>Confirma los valores</h2>
      <div v-if="raros.length" class="aviso">
        <strong>Valores poco habituales, ¿son correctos?</strong>
        <ul><li v-for="r in raros" :key="r">{{ r }}</li></ul>
      </div>
      <AlarmaBanner v-if="alarma.alarma" :motivos="alarma.motivos" :urgencias="alarma.urgencias" />
      <table>
        <tbody>
          <tr v-for="[k, v] in resumen" :key="k"><td>{{ k }}</td><td>{{ v }}</td></tr>
        </tbody>
      </table>
      <div class="row">
        <button class="sec" @click="confirmando = false">Corregir</button>
        <button :disabled="guardando" @click="guardar">Confirmar y guardar</button>
      </div>
    </div></div>
  </section>
</template>

<script setup lang="ts">
const { $supabase } = useNuxtApp()
const { paciente, cargar } = usePaciente()
const route = useRoute()

const ahora = new Date()
const f = reactive({
  fecha: String(route.query.fecha || hoyISO()),
  hora: `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`,
  tipo: '1',
  solucion: '', concentracion: '',
  vol_infundido_ml: '', permanencia_min: '', vol_drenado_ml: '',
  aspecto: '',
  peso_antes_kg: '', peso_despues_kg: '', pa_sistolica: '', pa_diastolica: '',
  glucosa: '', insulina_ui: '', orina_24h_ml: '', ingesta_ml: '',
  sintomas: [] as string[],
  incidencias: '', notas_doctor: '', nota_medido_estimado: '',
})

const num = (v: string | number | null | undefined) => (v === '' || v == null ? null : Number(v))
const txt = (v: string) => (v.trim() === '' ? null : v.trim())

const infundidoAnterior = ref<number | null>(null)
const pesoPrevio = ref<number | null>(null)
const duplicado = ref(false)
const error = ref('')
const confirmando = ref(false)
const guardando = ref(false)
const guardado = ref(false)

const numero = computed(() => (f.tipo === 'final' ? null : Number(f.tipo)))
const uf = computed(() => calcularUF(numero.value, num(f.vol_drenado_ml), infundidoAnterior.value))
const alarma = computed(() =>
  evaluarAlarmas({
    aspecto: (f.aspecto || null) as any,
    volDrenadoMl: num(f.vol_drenado_ml),
    infundidoAnteriorMl: infundidoAnterior.value,
    sistolica: num(f.pa_sistolica),
    diastolica: num(f.pa_diastolica),
    sintomas: f.sintomas,
  }),
)
const raros = computed(() =>
  valoresRaros({
    pesoAntesKg: num(f.peso_antes_kg), pesoDespuesKg: num(f.peso_despues_kg), pesoPreviokg: pesoPrevio.value,
    sistolica: num(f.pa_sistolica), diastolica: num(f.pa_diastolica), glucosa: num(f.glucosa),
    volInfundidoMl: num(f.vol_infundido_ml), volDrenadoMl: num(f.vol_drenado_ml),
  }),
)

async function buscarContexto() {
  // Duplicado: misma fecha y mismo recambio
  let q = $supabase.from('recambios').select('id', { count: 'exact', head: true }).eq('fecha', f.fecha)
  q = numero.value == null ? q.is('numero', null) : q.eq('numero', numero.value)
  duplicado.value = ((await q).count ?? 0) > 0

  // Infundido del recambio anterior (el drenado final se compara con el recambio 4)
  const prev = numero.value == null ? 4 : numero.value - 1
  infundidoAnterior.value = null
  if (prev >= 1) {
    const { data } = await $supabase.from('recambios').select('vol_infundido_ml').eq('fecha', f.fecha).eq('numero', prev).maybeSingle()
    infundidoAnterior.value = data?.vol_infundido_ml ?? null
  }
  // Ultimo peso registrado antes de esta fecha, para detectar saltos
  const { data: p } = await $supabase.from('recambios').select('peso_despues_kg,peso_antes_kg')
    .lte('fecha', f.fecha).or('peso_despues_kg.not.is.null,peso_antes_kg.not.is.null')
    .order('fecha', { ascending: false }).order('hora', { ascending: false }).limit(1).maybeSingle()
  pesoPrevio.value = p?.peso_despues_kg ?? p?.peso_antes_kg ?? null
}

const resumen = computed<[string, string][]>(() => [
  ['Fecha / hora', `${f.fecha} ${f.hora || ''}`],
  ['Recambio', f.tipo === 'final' ? 'Drenado final' : `Recambio ${f.tipo}`],
  ['Solución', fmt(txt(f.solucion))], ['Concentración', fmt(txt(f.concentracion))],
  ['Infundido', fmt(num(f.vol_infundido_ml), ' ml')], ['Permanencia', fmt(num(f.permanencia_min), ' min')],
  ...(f.tipo !== '1' ? ([['Drenado', fmt(num(f.vol_drenado_ml), ' ml')], ['UF', fmt(uf.value, ' ml')], ['Aspecto', fmt(f.aspecto || null)]] as [string, string][]) : []),
  ['Peso antes / después', `${fmt(num(f.peso_antes_kg))} / ${fmt(num(f.peso_despues_kg), ' kg')}`],
  ['Presión', `${fmt(num(f.pa_sistolica))} / ${fmt(num(f.pa_diastolica))}`],
  ['Glucosa', fmt(num(f.glucosa))], ['Insulina', fmt(num(f.insulina_ui), ' UI')],
  ...(f.tipo === 'final' ? ([['Orina 24 h', fmt(num(f.orina_24h_ml), ' ml')], ['Ingesta', fmt(num(f.ingesta_ml), ' ml')]] as [string, string][]) : []),
  ['Síntomas', f.sintomas.length ? f.sintomas.join(', ') : 'ninguno'],
])

function revisar() {
  if (duplicado.value) return
  error.value = ''
  confirmando.value = true
}

async function guardar() {
  if (!paciente.value) { error.value = 'No hay paciente registrada.'; return }
  guardando.value = true
  const final = f.tipo === 'final'
  const fila = {
    paciente_id: paciente.value.id,
    fecha: f.fecha, hora: f.hora || null,
    numero: numero.value, es_drenado_final: final,
    solucion: final ? null : txt(f.solucion), concentracion: final ? null : txt(f.concentracion),
    vol_infundido_ml: final ? null : num(f.vol_infundido_ml),
    permanencia_min: final ? null : num(f.permanencia_min),
    vol_drenado_ml: f.tipo === '1' ? null : num(f.vol_drenado_ml),
    uf_ml: uf.value,
    aspecto: f.tipo === '1' ? null : f.aspecto || null,
    peso_antes_kg: num(f.peso_antes_kg), peso_despues_kg: num(f.peso_despues_kg),
    pa_sistolica: num(f.pa_sistolica), pa_diastolica: num(f.pa_diastolica),
    glucosa: num(f.glucosa), insulina_ui: num(f.insulina_ui),
    sintomas: f.sintomas, incidencias: txt(f.incidencias), notas_doctor: txt(f.notas_doctor),
    nota_medido_estimado: txt(f.nota_medido_estimado),
    senal_alarma: alarma.value.alarma,
    orina_24h_ml: final ? num(f.orina_24h_ml) : null, ingesta_ml: final ? num(f.ingesta_ml) : null,
  }
  const { error: e } = await $supabase.from('recambios').insert(fila)
  guardando.value = false
  confirmando.value = false
  if (e) {
    if (e.code === '23505') duplicado.value = true
    else error.value = `No se pudo guardar: ${e.message}`
    return
  }
  guardado.value = true
}

onMounted(async () => { await cargar(); await buscarContexto() })
watch(() => [f.fecha, f.tipo], buscarContexto)
</script>
