/** Fecha local en formato YYYY-MM-DD. */
export function hoyISO(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${dd}`
}
export function sumarDias(fecha: string, dias: number): string {
  const [y, m, d] = fecha.split('-').map(Number)
  return hoyISO(new Date(y!, m! - 1, d! + dias))
}
export const fmt = (v: unknown, unidad = '') => (v == null || v === '' ? 'sin dato' : `${v}${unidad}`)
