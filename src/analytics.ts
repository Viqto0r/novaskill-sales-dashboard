import { assumptions, report } from './data'

const { months, contractor, launch, staffing } = report

export const growth = (current: number, previous: number) => (current / previous - 1) * 100
export const flowRatio = (warm: number, hot: number) => warm / hot
export const recordedActivity = contractor.shiftSize * contractor.recordedHours
export const flowGrowth = {
  warm: growth(months[2].warm, months[0].warm),
  hot: growth(months[2].hot, months[0].hot),
}

export function monthlyMetrics(index: number) {
  const month = months[index]
  const previous = months[index - 1]

  return {
    ...month,
    ratio: flowRatio(month.warm, month.hot),
    warmGrowth: previous ? growth(month.warm, previous.warm) : null,
    hotGrowth: previous ? growth(month.hot, previous.hot) : null,
  }
}

export function staffingPlan(requiredHours: number) {
  const calculatedShift = requiredHours / staffing.productiveHoursPerManager
  const minShift = Math.ceil(calculatedShift)
  const weeklyShifts = minShift * staffing.openDays
  const sixDayHeadcount = Math.ceil(weeklyShifts / staffing.sixDayWeek)
  const fiveDayHeadcount = Math.ceil(weeklyShifts / staffing.fiveDayWeek)

  return {
    calculatedShift, minShift, weeklyShifts, sixDayHeadcount, fiveDayHeadcount,
    reserveHeadcount: assumptions.staffingReserve.map(percent =>
      Math.ceil(fiveDayHeadcount * (100 + percent) / 100),
    ),
  }
}

export type LoadStatus = 'deficit' | 'balance' | 'reserve'

export function loadStatus(loadPercent: number): LoadStatus {
  if (loadPercent > 100) return 'deficit'
  if (loadPercent > assumptions.loadReserveThreshold) return 'balance'
  return 'reserve'
}

export function shiftMetrics(managers: number, requiredHours: number = staffing.requiredHours) {
  const capacity = managers * staffing.productiveHoursPerManager
  const loadPercent = requiredHours / capacity * 100

  return {
    capacity,
    hoursPerManager: requiredHours / managers,
    loadPercent,
    spareHours: capacity - requiredHours,
    status: loadStatus(loadPercent),
  }
}

const august = months[2]

export const volumeScenarios = [
  { id: 'normal', label: 'Обычный день', contacts: august.warm },
  { id: 'launch', label: 'Средний запуск', contacts: launch.averageContacts },
  { id: 'peak', label: 'Максимальный пик', contacts: launch.maxContacts },
].map(scenario => {
  const multiplier = scenario.contacts / august.warm
  const hours = staffing.requiredHours * multiplier

  return { ...scenario, multiplier, hours, minShift: staffingPlan(hours).minShift }
})

export const format = (value: number, digits = 0) =>
  new Intl.NumberFormat('ru-RU', { maximumFractionDigits: digits }).format(value)

export const signedPercent = (value: number) => `+${format(value, 1)}%`
