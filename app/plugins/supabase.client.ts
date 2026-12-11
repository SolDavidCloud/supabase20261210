import { createClient } from '@supabase/supabase-js'

export default defineNuxtPlugin(() => {
  const { supabaseUrl, supabaseAnonKey } = useRuntimeConfig().public
  const supabase = createClient(supabaseUrl as string, supabaseAnonKey as string)
  return { provide: { supabase } }
})
