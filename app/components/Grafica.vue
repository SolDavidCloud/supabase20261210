<template>
  <figure>
    <figcaption><strong>{{ titulo }}</strong></figcaption>
    <p v-if="!validos.length" class="muted">sin dato</p>
    <svg v-else :viewBox="`0 0 ${W} ${H}`" width="100%" role="img" :aria-label="titulo">
      <line :x1="pad" :y1="H - pad" :x2="W - pad" :y2="H - pad" stroke="#999" />
      <template v-if="tipo === 'barras'">
        <g v-for="(p, i) in puntos" :key="i">
          <rect v-if="p.valor != null" :x="x(i) - bw / 2" :y="y(Math.max(p.valor, 0))" :width="bw"
            :height="Math.abs(y(p.valor) - y(0))" :fill="p.valor >= 0 ? '#0b5cad' : '#c62828'" />
          <text :x="x(i)" :y="H - 4" font-size="9" text-anchor="middle">{{ p.etiqueta }}</text>
          <text v-if="p.valor != null" :x="x(i)" :y="y(p.valor) - 3" font-size="9" text-anchor="middle">{{ p.valor }}</text>
        </g>
      </template>
      <template v-else>
        <polyline :points="linea" fill="none" stroke="#0b5cad" stroke-width="2" />
        <g v-for="(p, i) in puntos" :key="i">
          <template v-if="p.valor != null">
            <circle :cx="x(i)" :cy="y(p.valor)" r="3" fill="#0b5cad" />
            <text :x="x(i)" :y="y(p.valor) - 6" font-size="9" text-anchor="middle">{{ p.valor }}</text>
          </template>
          <text :x="x(i)" :y="H - 4" font-size="9" text-anchor="middle">{{ p.etiqueta }}</text>
        </g>
      </template>
    </svg>
  </figure>
</template>

<script setup lang="ts">
const props = defineProps<{ titulo: string; tipo: 'barras' | 'linea'; puntos: { etiqueta: string; valor: number | null }[] }>()
const W = 360, H = 150, pad = 18
const validos = computed(() => props.puntos.filter((p) => p.valor != null).map((p) => p.valor as number))
const min = computed(() => (props.tipo === 'barras' ? Math.min(0, ...validos.value) : Math.min(...validos.value) - 1))
const max = computed(() => Math.max(...validos.value, props.tipo === 'barras' ? 1 : min.value + 1))
const n = computed(() => Math.max(props.puntos.length, 1))
const bw = computed(() => Math.min(24, (W - 2 * pad) / n.value - 4))
const x = (i: number) => pad + ((i + 0.5) * (W - 2 * pad)) / n.value
const y = (v: number) => pad + (1 - (v - min.value) / (max.value - min.value || 1)) * (H - 2 * pad - 10)
const linea = computed(() =>
  props.puntos.flatMap((p, i) => (p.valor == null ? [] : [`${x(i)},${y(p.valor)}`])).join(' '),
)
</script>
