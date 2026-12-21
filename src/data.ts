export const report = {
  period: 'Июнь — август 2026',
  sources: ['CRM', 'телефония', 'платформа курса'],
  months: [
    { id: 'jun', label: 'Июнь', warm: 92, hot: 9 },
    { id: 'jul', label: 'Июль', warm: 127, hot: 14 },
    { id: 'aug', label: 'Август', warm: 176, hot: 18 },
  ],
  launch: { averageContacts: 420, maxContacts: 690, maxHot: 86, peakDays: 2 },
  evening: { share: 64, interval: '18:30–22:30' },
  contractor: {
    headcount: 12,
    shiftSize: 9.2,
    callsPerManager: 96,
    messagesPerManager: 118,
    phoneMinutes: 128,
    recordedHours: 6.2,
  },
  response: { median: '8 ч 40 мин', within15Minutes: 6, within3WorkingHours: 34, automaticFirst: 65 },
  funnel: {
    base: 100,
    stages: ['Входящий поток', 'Начали диалог', 'Оформили заказ или внесли деньги', 'Полная оплата за 14 дней'],
    warm: { label: 'Тёплые контакты', values: [64, 18, 7] },
    hot: { label: 'Горячие заявки', values: [82, 61, 43] },
  },
  staffing: { requiredHours: 48, productiveHoursPerManager: 7, openDays: 7, sixDayWeek: 6, fiveDayWeek: 5 },
} as const

export const assumptions = {
  staffingReserve: [20, 30],
  loadReserveThreshold: 85,
} as const
