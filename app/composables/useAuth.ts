import type { User } from '@supabase/supabase-js'

export type Rol = 'cuidador' | 'doctor'

export function useAuth() {
  const { $supabase } = useNuxtApp()
  const user = useState<User | null>('user', () => null)
  const rol = useState<Rol | null>('rol', () => null)
  const listo = useState('auth-listo', () => false)

  async function cargarRol() {
    const { data } = await $supabase.from('profiles').select('rol').maybeSingle()
    rol.value = (data?.rol as Rol) ?? null
  }

  async function iniciar() {
    if (listo.value) return
    const { data } = await $supabase.auth.getSession()
    user.value = data.session?.user ?? null
    if (user.value) await cargarRol()
    listo.value = true
  }

  async function iniciarSesion(email: string, password: string) {
    const { data, error } = await $supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    user.value = data.user
    await cargarRol()
  }

  async function cerrarSesion() {
    await $supabase.auth.signOut()
    user.value = null
    rol.value = null
  }

  return { user, rol, listo, iniciar, iniciarSesion, cerrarSesion }
}
