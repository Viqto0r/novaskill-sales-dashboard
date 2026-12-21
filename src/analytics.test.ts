import { describe, expect, it } from 'vitest'
import { flowRatio, growth, loadStatus, monthlyMetrics, recordedActivity, shiftMetrics, staffingPlan, volumeScenarios } from './analytics'
import { report } from './data'

describe('Поток обращений', () => {
  it('рассчитывает помесячный рост, сохраняя июнь без сравнения', () => {
    expect(monthlyMetrics(0)).toMatchObject({ warm: 92, hot: 9, warmGrowth: null, hotGrowth: null })
    expect(monthlyMetrics(1).warmGrowth).toBeCloseTo(38.04, 2)
    expect(monthlyMetrics(2).warmGrowth).toBeCloseTo(38.58, 2)
  })

  it('рассчитывает рост между июнем и августом', () => {
    const [june, , august] = report.months
    expect(growth(august.warm, june.warm)).toBeCloseTo(91.3, 1)
    expect(growth(august.hot, june.hot)).toBe(100)
  })

  it('рассчитывает соотношение каждого месяца', () => {
    expect(flowRatio(176, 18)).toBeCloseTo(9.8, 1)
    expect(monthlyMetrics(0).ratio).toBeCloseTo(10.2, 1)
    expect(monthlyMetrics(1).ratio).toBeCloseTo(9.1, 1)
    expect(monthlyMetrics(2).ratio).toBeCloseTo(9.8, 1)
  })

  it('рассчитывает суммарную зафиксированную активность подрядчика', () => {
    expect(recordedActivity).toBeCloseTo(57.04, 2)
  })
})

describe('Планирование штата', () => {
  it('округляет минимум в смене и переводит его в штат обоих графиков', () => {
    const plan = staffingPlan(report.staffing.requiredHours)
    expect(plan.calculatedShift).toBeCloseTo(6.857, 3)
    expect(plan).toMatchObject({
      minShift: 7, weeklyShifts: 49, sixDayHeadcount: 9, fiveDayHeadcount: 10, reserveHeadcount: [12, 13],
    })
  })

  it('сохраняет точный минимум на границе смены и округляет следующий час вверх', () => {
    expect(staffingPlan(49).minShift).toBe(7)
    expect(staffingPlan(50).minShift).toBe(8)
    expect(staffingPlan(35).reserveHeadcount).toEqual([9, 10])
  })

  it.each([
    [0, 176, 1, 48, 7],
    [1, 420, 2.39, 114.5, 17],
    [2, 690, 3.92, 188.2, 27],
  ])('считает стресс-сценарий с индексом %i', (index, contacts, multiplier, hours, minShift) => {
    const scenario = volumeScenarios[index]
    expect(scenario.contacts).toBe(contacts)
    expect(scenario.multiplier).toBeCloseTo(multiplier, 2)
    expect(scenario.hours).toBeCloseTo(hours, 1)
    expect(scenario.minShift).toBe(minShift)
  })
})

describe('Калькулятор смены', () => {
  it.each([
    { managers: 6, capacity: 42, hoursPerManager: 8, spareHours: -6, loadPercent: 114.3, status: 'deficit' },
    { managers: 7, capacity: 49, hoursPerManager: 6.86, spareHours: 1, loadPercent: 98, status: 'balance' },
    { managers: 9, capacity: 63, hoursPerManager: 5.33, spareHours: 15, loadPercent: 76.2, status: 'reserve' },
  ])('проверяет сценарий с $managers менеджерами', ({ managers, capacity, hoursPerManager, spareHours, loadPercent, status }) => {
    const result = shiftMetrics(managers)
    expect(result).toMatchObject({ capacity, spareHours, status })
    expect(result.hoursPerManager).toBeCloseTo(hoursPerManager, 2)
    expect(result.loadPercent).toBeCloseTo(loadPercent, 1)
  })

  it.each([
    [84.99, 'reserve'], [85, 'reserve'], [85.01, 'balance'],
    [99.99, 'balance'], [100, 'balance'], [100.01, 'deficit'],
  ])('возвращает правильный статус при загрузке %s%%', (percent, status) => {
    expect(loadStatus(percent)).toBe(status)
  })

  it('использует часы стресс-сценария без промежуточного округления', () => {
    const peak = volumeScenarios[2]
    expect(shiftMetrics(26, peak.hours).status).toBe('deficit')
    expect(shiftMetrics(27, peak.hours).status).toBe('balance')
    expect(shiftMetrics(31, peak.hours).spareHours).toBeCloseTo(28.82, 2)
  })
})
