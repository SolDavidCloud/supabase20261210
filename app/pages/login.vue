<template>
  <section class="login-grid">
    <div class="info">
    <div class="card hero">
      <div class="gota"><Caduceo :size="84" /></div>
      <h1>Bitácora de diálisis</h1>
      <p>El registro simple que cuida a quien más quieres.</p>
    </div>

    <div class="pasos">
      <div class="paso a">
        <div class="ico">📝</div>
        <div><h2>¿Para qué sirve?</h2>
          <p>Anota en segundos cada recambio: volúmenes, líquido, peso, presión, glucosa y síntomas. La app calcula la ultrafiltración sola y arma reportes para el nefrólogo.</p></div>
      </div>
      <div class="paso b">
        <div class="ico">🚨</div>
        <div><h2>¿Por qué importa?</h2>
          <p>Un líquido turbio, un drenado bajo o un salto de peso pueden ser la primera señal de un problema. Verlo a tiempo permite avisar al médico y evitar complicaciones.</p></div>
      </div>
      <div class="paso c">
        <div class="ico">💚</div>
        <div><h2>Un hábito simple, un gran efecto</h2>
          <p>Unos minutos al día dan al médico datos completos para cada consulta, y a la familia tranquilidad y confianza.</p></div>
      </div>
    </div>
    <p class="cita">Registrar poco, todos los días, mejora la calidad de vida.</p>
    <p class="nota">La app nunca sugiere ni cambia prescripciones. Ante una alarma solo recomienda contactar de inmediato al médico o a la unidad de diálisis. Tus datos viven solo en tu proyecto Supabase.</p>

    </div>

    <div class="acceso">
    <form class="card" @submit.prevent="entrar()">
      <h2>Iniciar sesión</h2>
      <label for="email">Correo</label>
      <input id="email" v-model="email" type="email" autocomplete="username" required />
      <label for="pw">Contraseña</label>
      <input id="pw" v-model="password" type="text" autocomplete="current-password" required />
      <p v-if="error" class="error">{{ error }}</p>
      <button class="block" :disabled="cargando">Ingresar</button>
    </form>

    <div class="card demo">
      <strong>Demo (MVP, datos de ejemplo)</strong>
      <p class="muted">Usuarios de ejemplo para revisar la app fácilmente.</p>
      <div class="row">
        <button type="button" :disabled="cargando" @click="entrar(CUIDADOR)">Ingresar como cuidador</button>
        <button type="button" class="sec" :disabled="cargando" @click="entrar(DOCTOR)">Ingresar como doctor</button>
      </div>
    </div>
    </div>
    <PiePagina class="pie-login" />
  </section>
</template>

<script setup lang="ts">
const CUIDADOR = { email: 'cuidador@ejemplo.test', password: 'Ejemplo-12345' }
const DOCTOR = { email: 'doctor@ejemplo.test', password: 'Ejemplo-12345' }

const { iniciarSesion } = useAuth()
const email = ref(CUIDADOR.email)
const password = ref(CUIDADOR.password)
const error = ref('')
const cargando = ref(false)

async function entrar(cred?: { email: string; password: string }) {
  if (cred) { email.value = cred.email; password.value = cred.password }
  cargando.value = true
  error.value = ''
  try {
    await iniciarSesion(email.value, password.value)
    await navigateTo('/')
  } catch {
    error.value = 'Correo o contraseña incorrectos.'
  } finally {
    cargando.value = false
  }
}
</script>
