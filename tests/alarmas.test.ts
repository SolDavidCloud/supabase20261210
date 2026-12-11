import { describe, expect, it } from 'vitest'
import { evaluarAlarmas, valoresRaros } from '../app/utils/alarmas'

describe('alarmas', () => {
  it('campos vacios no generan alarma', () => expect(evaluarAlarmas({}).alarma).toBe(false))
  it('liquido turbio o con sangre', () => {
    expect(evaluarAlarmas({ aspecto: 'turbio' }).alarma).toBe(true)
    expect(evaluarAlarmas({ aspecto: 'con_sangre' }).alarma).toBe(true)
    expect(evaluarAlarmas({ aspecto: 'claro' }).alarma).toBe(false)
  })
  it('drenado mucho menor a lo infundido', () => {
    expect(evaluarAlarmas({ volDrenadoMl: 500, infundidoAnteriorMl: 2000 }).alarma).toBe(true)
    expect(evaluarAlarmas({ volDrenadoMl: 1900, infundidoAnteriorMl: 2000 }).alarma).toBe(false)
  })
  it('presion muy alta o muy baja', () => {
    expect(evaluarAlarmas({ sistolica: 190, diastolica: 80 }).alarma).toBe(true)
    expect(evaluarAlarmas({ sistolica: 85, diastolica: 60 }).alarma).toBe(true)
    expect(evaluarAlarmas({ sistolica: 120, diastolica: 80 }).alarma).toBe(false)
  })
  it('sintomas; dolor de pecho sugiere urgencias', () => {
    const r = evaluarAlarmas({ sintomas: ['fiebre', 'dolor_pecho'] })
    expect(r.alarma).toBe(true)
    expect(r.urgencias).toBe(true)
    expect(evaluarAlarmas({ sintomas: ['fiebre'] }).urgencias).toBe(false)
  })
})

describe('valores raros', () => {
  it('sin datos no hay avisos', () => expect(valoresRaros({})).toEqual([]))
  it('salto de peso y error de dedo', () => {
    expect(valoresRaros({ pesoAntesKg: 60, pesoPreviokg: 65 })).toContain('Salto de peso respecto al último registro')
    expect(valoresRaros({ pesoAntesKg: 6 })).toContain('Peso fuera de lo habitual')
    expect(valoresRaros({ glucosa: 1100 })).toContain('Glucosa fuera de lo habitual')
  })
})
