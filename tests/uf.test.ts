import { describe, expect, it } from 'vitest'
import { calcularUF, ufDelDia } from '../app/utils/uf'

describe('UF', () => {
  it('recambio 1 no tiene UF', () => expect(calcularUF(1, 500, 2000)).toBeNull())
  it('drenado menos infundido del anterior', () => expect(calcularUF(2, 2300, 2000)).toBe(300))
  it('puede ser negativa', () => expect(calcularUF(3, 1800, 2000)).toBe(-200))
  it('sin datos queda vacia, no se inventa', () => {
    expect(calcularUF(2, null, 2000)).toBeNull()
    expect(calcularUF(2, 2000, undefined)).toBeNull()
  })
  it('UF del dia es la suma, ignorando vacias', () => {
    expect(ufDelDia([null, 300, -100, 200])).toBe(400)
    expect(ufDelDia([null, undefined])).toBeNull()
  })
})
