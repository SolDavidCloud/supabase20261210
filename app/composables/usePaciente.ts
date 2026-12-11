export interface Paciente {
  id: string
  nombre: string
  medico_tratante: string | null
  peso_seco_kg: number | null
  meta_uf_ml: number | null
}

/** MVP: una sola paciente. */
export function usePaciente() {
  const { $supabase } = useNuxtApp()
  const paciente = useState<Paciente | null>('paciente', () => null)
  async function cargar() {
    const { data } = await $supabase.from('pacientes').select('*').limit(1).maybeSingle()
    paciente.value = data as Paciente | null
    return paciente.value
  }
  return { paciente, cargar }
}
