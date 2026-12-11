// Ultrafiltracion (UF). Nunca se inventan valores: si falta un dato, la UF queda vacia (null).

/** UF del recambio = drenado de este recambio - infundido del recambio anterior. */
export function calcularUF(
  numero: number | null,
  volDrenadoMl: number | null | undefined,
  infundidoAnteriorMl: number | null | undefined,
): number | null {
  if (numero === 1) return null // el recambio 1 es solo de infusion
  if (volDrenadoMl == null || infundidoAnteriorMl == null) return null
  return volDrenadoMl - infundidoAnteriorMl
}

/** UF del dia = suma de las UF que si existen. Sin ninguna, null. */
export function ufDelDia(ufs: Array<number | null | undefined>): number | null {
  const validas = ufs.filter((u): u is number => u != null)
  return validas.length ? validas.reduce((a, b) => a + b, 0) : null
}
