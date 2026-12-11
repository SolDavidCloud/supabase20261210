// Reglas de senales de alarma y de valores raros.
// Los umbrales son AVISOS de la app, no prescripciones ni metas del paciente.
// La app solo recomienda contactar al medico; nunca da consejos de tratamiento.

export const UMBRALES = {
  drenadoMinimoRatio: 0.5, // drenado < 50% de lo infundido en el recambio anterior
  sistolicaAlta: 180,
  sistolicaBaja: 90,
  diastolicaAlta: 110,
  diastolicaBaja: 50,
  // valores raros (pide confirmacion, no bloquea)
  saltoPesoKg: 2,
  pesoMinKg: 20,
  pesoMaxKg: 200,
  glucosaMin: 40,
  glucosaMax: 400,
  paMin: 50,
  paMax: 250,
  volMaxMl: 5000,
} as const

export const SINTOMAS = [
  { id: 'dolor_abdominal', etiqueta: 'Dolor abdominal' },
  { id: 'fiebre', etiqueta: 'Fiebre' },
  { id: 'enrojecimiento_secrecion', etiqueta: 'Enrojecimiento o secreción en el sitio del catéter' },
  { id: 'falta_aire', etiqueta: 'Falta de aire' },
  { id: 'dolor_pecho', etiqueta: 'Dolor en el pecho' },
  { id: 'confusion', etiqueta: 'Confusión' },
] as const

export interface DatosAlarma {
  aspecto?: 'claro' | 'turbio' | 'con_sangre' | null
  volDrenadoMl?: number | null
  infundidoAnteriorMl?: number | null
  sistolica?: number | null
  diastolica?: number | null
  sintomas?: string[]
}

export interface ResultadoAlarma {
  alarma: boolean
  motivos: string[]
  urgencias: boolean // hay dolor en el pecho: ir a urgencias
}

export function evaluarAlarmas(d: DatosAlarma): ResultadoAlarma {
  const motivos: string[] = []
  if (d.aspecto === 'turbio') motivos.push('Líquido drenado turbio')
  if (d.aspecto === 'con_sangre') motivos.push('Líquido drenado con sangre')

  if (
    d.volDrenadoMl != null &&
    d.infundidoAnteriorMl != null &&
    d.infundidoAnteriorMl > 0 &&
    d.volDrenadoMl < d.infundidoAnteriorMl * UMBRALES.drenadoMinimoRatio
  ) {
    motivos.push('Drenado mucho menor a lo infundido')
  }

  if (d.sistolica != null && d.sistolica >= UMBRALES.sistolicaAlta) motivos.push('Presión muy alta')
  if (d.diastolica != null && d.diastolica >= UMBRALES.diastolicaAlta) motivos.push('Presión muy alta')
  if (d.sistolica != null && d.sistolica <= UMBRALES.sistolicaBaja) motivos.push('Presión muy baja')
  if (d.diastolica != null && d.diastolica <= UMBRALES.diastolicaBaja) motivos.push('Presión muy baja')

  for (const s of SINTOMAS) {
    if (d.sintomas?.includes(s.id)) motivos.push(s.etiqueta)
  }

  const unicos = [...new Set(motivos)]
  return {
    alarma: unicos.length > 0,
    motivos: unicos,
    urgencias: !!d.sintomas?.includes('dolor_pecho'),
  }
}

export const MENSAJE_ALARMA =
  'Contacte de inmediato a su médico o a la unidad de diálisis. Si el malestar es fuerte o hay dolor en el pecho, vaya a urgencias.'

export interface DatosRaros {
  pesoAntesKg?: number | null
  pesoDespuesKg?: number | null
  pesoPreviokg?: number | null // ultimo peso registrado
  sistolica?: number | null
  diastolica?: number | null
  glucosa?: number | null
  volInfundidoMl?: number | null
  volDrenadoMl?: number | null
}

/** Posibles errores de dedo o saltos raros. Se piden confirmar, no se bloquean. */
export function valoresRaros(d: DatosRaros): string[] {
  const u = UMBRALES
  const r: string[] = []
  const fueraPeso = (p?: number | null) => p != null && (p < u.pesoMinKg || p > u.pesoMaxKg)
  if (fueraPeso(d.pesoAntesKg) || fueraPeso(d.pesoDespuesKg)) r.push('Peso fuera de lo habitual')
  if (d.pesoAntesKg != null && d.pesoDespuesKg != null && Math.abs(d.pesoAntesKg - d.pesoDespuesKg) > u.saltoPesoKg)
    r.push('Diferencia grande entre peso antes y después')
  const base = d.pesoPreviokg
  for (const p of [d.pesoAntesKg, d.pesoDespuesKg])
    if (p != null && base != null && Math.abs(p - base) > u.saltoPesoKg) {
      r.push('Salto de peso respecto al último registro')
      break
    }
  for (const p of [d.sistolica, d.diastolica])
    if (p != null && (p < u.paMin || p > u.paMax)) {
      r.push('Presión arterial fuera de lo habitual')
      break
    }
  if (d.sistolica != null && d.diastolica != null && d.diastolica >= d.sistolica)
    r.push('La diastólica es mayor o igual que la sistólica')
  if (d.glucosa != null && (d.glucosa < u.glucosaMin || d.glucosa > u.glucosaMax)) r.push('Glucosa fuera de lo habitual')
  for (const v of [d.volInfundidoMl, d.volDrenadoMl])
    if (v != null && v > u.volMaxMl) {
      r.push('Volumen muy grande (¿error de captura?)')
      break
    }
  return r
}
