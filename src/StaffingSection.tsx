import { useState } from 'react'
import { Activity, CircleAlert, CircleCheck, Minus, Plus, SlidersHorizontal, UsersRound } from 'lucide-react'
import { format, shiftMetrics, staffingPlan, volumeScenarios } from './analytics'
import { assumptions, report } from './data'
import type { LoadStatus } from './analytics'

const { staffing } = report
const base = staffingPlan(staffing.requiredHours)
const maxManagers = volumeScenarios[2].minShift + 4
const statuses = {
  deficit: { label: 'Дефицит', icon: CircleAlert },
  balance: { label: 'Баланс', icon: Activity },
  reserve: { label: 'Резерв', icon: CircleCheck },
} satisfies Record<LoadStatus, { label: string; icon: typeof Activity }>

export function StaffingSection() {
  const [scenarioIndex, setScenarioIndex] = useState(0)
  const [managers, setManagers] = useState(base.minShift)
  const scenario = volumeScenarios[scenarioIndex]
  const metrics = shiftMetrics(managers, scenario.hours)
  const status = statuses[metrics.status]
  const StatusIcon = status.icon

  return (
    <section className="section staffing-section" id="staffing" aria-labelledby="staffing-title">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><SlidersHorizontal size={16} aria-hidden="true" /> Калькулятор команды</p>
            <h2 id="staffing-title">Сколько менеджеров нужно</h2>
          </div>
          <p className="section-context">Одна смена даёт {staffing.productiveHoursPerManager} полезных часов на человека</p>
        </div>

        <div className="scenario-picker" role="group" aria-label="Сценарий нагрузки">
          {volumeScenarios.map((item, index) => (
            <button type="button" aria-pressed={scenarioIndex === index} key={item.id} onClick={() => setScenarioIndex(index)}>
              <span>{item.label}</span>
              <strong>{format(item.hours, 1)} ч</strong>
              <span className="scenario-min">Мин. {item.minShift} в смене</span>
            </button>
          ))}
        </div>
        <p className="scenario-note">
          Запуск и пик — условные стресс-сценарии. В модели {staffing.requiredHours} ч соответствуют {volumeScenarios[0].contacts} контактам, а трудозатраты растут пропорционально потоку. Обе зависимости требуют проверки, поэтому постоянный штат рассчитываем по обычному дню.
        </p>

        <div className="calculator-grid">
          <div className="panel calculator-control">
            <div className="panel-heading">
              <div><h3>Менеджеров в смене</h3><p>Проверьте мощность команды</p></div>
              <span className="icon-tile"><UsersRound size={20} aria-hidden="true" /></span>
            </div>
            <div className="stepper">
              <button type="button" aria-label="Убрать одного менеджера" disabled={managers === 1} onClick={() => setManagers(managers - 1)}><Minus size={20} aria-hidden="true" /></button>
              <output data-testid="manager-count" htmlFor="manager-range">{managers}</output>
              <button type="button" aria-label="Добавить одного менеджера" disabled={managers === maxManagers} onClick={() => setManagers(managers + 1)}><Plus size={20} aria-hidden="true" /></button>
            </div>
            <input id="manager-range" type="range" min={1} max={maxManagers} step={1} value={managers}
              aria-label="Менеджеров в смене" onChange={event => setManagers(event.currentTarget.valueAsNumber)} />
            <div className="range-labels" aria-hidden="true"><span>1</span><span>{maxManagers}</span></div>
          </div>

          <div className="panel calculator-results" aria-live="polite">
            <div className="result-heading">
              <div><h3>Загрузка команды</h3><p>{scenario.label} · {format(scenario.hours, 1)} полезных ч в день</p></div>
              <span className={`status status-${metrics.status}`} data-testid="load-status"><StatusIcon size={16} aria-hidden="true" /> {status.label}</span>
            </div>
            <p className="load-number" data-testid="load">{format(metrics.loadPercent, 1)}%</p>
            <div className={`load-bar load-${metrics.status}`} aria-hidden="true"><span style={{ width: `${Math.min(metrics.loadPercent, 100)}%` }} /></div>
            <dl className="result-metrics">
              <div><dt>Мощность в день</dt><dd data-testid="capacity">{format(metrics.capacity, 1)} ч</dd></div>
              <div><dt>Нагрузка на человека</dt><dd data-testid="per-manager">{format(metrics.hoursPerManager, 2)} ч</dd></div>
              <div><dt>{metrics.spareHours < 0 ? 'Дефицит времени' : 'Свободный ресурс'}</dt><dd data-testid="spare">{format(Math.abs(metrics.spareHours), 1)} ч</dd></div>
            </dl>
            <p className="small-note">Порог резерва {assumptions.loadReserveThreshold}% — аналитическое допущение.</p>
          </div>
        </div>

        <div className="staffing-plan">
          <div>
            <h3>Постоянный штат</h3>
            <p>{staffing.requiredHours} ÷ {staffing.productiveHoursPerManager} ≈ {format(base.calculatedShift, 2)} → <strong>{base.minShift} в смене</strong>. За {staffing.openDays} дней нужно {base.weeklyShifts} человеко-смен.</p>
          </div>
          <dl>
            <div><dt>{staffing.sixDayWeek} смен в неделю</dt><dd>{base.sixDayHeadcount} <span>сотрудников</span></dd><dd className="small-note">{base.weeklyShifts} ÷ {staffing.sixDayWeek} с округлением вверх</dd></div>
            <div><dt>График 5/2</dt><dd>{base.fiveDayHeadcount} <span>сотрудников</span></dd><dd className="small-note">{base.weeklyShifts} ÷ {staffing.fiveDayWeek} с округлением вверх</dd></div>
            <div><dt>С резервом при 5/2</dt><dd>{base.reserveHeadcount.join('–')} <span>сотрудников</span></dd><dd className="small-note">+{assumptions.staffingReserve.join('–')}% к базовому штату</dd></div>
          </dl>
          <p className="small-note">Резерв {assumptions.staffingReserve.join('–')}% на отпуска, болезни и колебания потока — аналитическое допущение. На дни запуска запланируйте дополнительное усиление.</p>
        </div>
      </div>
    </section>
  )
}
