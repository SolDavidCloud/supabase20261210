export default defineNuxtRouteMiddleware(async (to) => {
  const { user, rol, iniciar } = useAuth()
  await iniciar()
  if (!user.value && to.path !== '/login') return navigateTo('/login')
  if (user.value && to.path === '/login') return navigateTo('/')
  // El doctor es de solo lectura (RLS lo hace cumplir; aqui solo se oculta la pantalla).
  if (rol.value === 'doctor' && to.path === '/nuevo') return navigateTo('/')
})
