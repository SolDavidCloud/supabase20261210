<template>
  <svg viewBox="0 0 64 64" :width="size" :height="size" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Caduceo">
    <line x1="32" y1="9" x2="32" y2="60" stroke-width="3" />
    <circle cx="32" cy="7" r="3.5" fill="currentColor" stroke="none" />
    <path d="M30 16 C23 9 12 11 3 13 C9 16 13 17 19 18 C13 19 9 21 7 24 C15 24 23 22 30 21" stroke-width="2.5" fill="currentColor" fill-opacity=".25" />
    <path d="M34 16 C41 9 52 11 61 13 C55 16 51 17 45 18 C51 19 55 21 57 24 C49 24 41 22 34 21" stroke-width="2.5" fill="currentColor" fill-opacity=".25" />
    <path d="M32 58 C17 52 47 46 32 40 C17 34 47 28 32 22" stroke-width="3" />
    <path d="M32 58 C47 52 17 46 32 40 C47 34 17 28 32 22" stroke-width="3" />
  </svg>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 24 })
</script>
