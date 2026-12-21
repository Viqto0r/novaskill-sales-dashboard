import { useState } from 'react'
import { ArrowUpRight, Bot, Clock3, MoonStar, TrendingUp } from 'lucide-react'
import { flowGrowth, format, monthlyMetrics, recordedActivity, signedPercent, volumeScenarios } from './analytics'
import { report } from './data'

const { months, launch, evening, staffing, contractor, response, funnel } = report
const chartTicks = [200, 150, 100, 50, 0]

interface VolumeSectionProps {
  monthIndex: number
  onMonthChange: (index: number) => void
}

export function VolumeSection({ monthIndex, onMonthChange }: VolumeSectionProps) {
  const month = monthlyMetrics(monthIndex)

  return (
    <section className="section container" id="flow" aria-labelledby="flow-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow"><TrendingUp size={16} aria-hidden="true" /> Динамика спроса</p>
          <h2 id="flow-title">Входящий поток</h2>
        </div>
        <div className="segmented" role="group" aria-label="Месяц отчёта">
          {months.map((item, index) => (
            <button type="button" key={item.id} aria-pressed={monthIndex === index} onClick={() => onMonthChange(index)}>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flow-grid">
        <div className="panel flow-panel">
          <div className="panel-heading">
            <div>
              <h3>Обращения в день</h3>
              <p>Среднее по месяцам · июнь–август</p>
            </div>
            <div className="chart-legend">
              <span><i className="legend-warm" /> Тёплые</span>
              <span><i className="legend-hot" /> Горячие</span>
            </div>
          </div>
          <div className="chart" role="group" aria-label="Столбчатый график обращений в день">
            <div className="chart-axis" aria-hidden="true">
              {chartTicks.map(tick => <span key={tick}>{tick}</span>)}
            </div>
            <div className="chart-plot">
              <div className="chart-gridlines" aria-hidden="true"><i /><i /><i /><i /><i /></div>
              {months.map((item, index) => (
                <div className={index === monthIndex ? 'chart-group selected' : 'chart-group'} key={item.id}
                  role="group" aria-label={`${item.label}${index === monthIndex ? ', выбран' : ''}`}>
                  <div className="chart-bars">
                    <div className="chart-bar bar-warm" style={{ height: `${item.warm / chartTicks[0] * 100}%` }}
                      role="img" aria-label={`Тёплые контакты: ${item.warm}`}><span aria-hidden="true">{item.warm}</span></div>
                    <div className="chart-bar bar-hot" style={{ height: `${item.hot / chartTicks[0] * 100}%` }}
                      role="img" aria-label={`Горячие заявки: ${item.hot}`}><span aria-hidden="true">{item.hot}</span></div>
                  </div>
                  <span className="chart-month" aria-hidden="true">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="chart-footer">
            <div><ArrowUpRight size={17} aria-hidden="true" /> <span>За период <b>{signedPercent(flowGrowth.warm)}</b> тёплых и <b>{signedPercent(flowGrowth.hot)}</b> горячих</span></div>
            <div aria-live="polite"><span>Соотношение в выбранном месяце <b data-testid="flow-ratio">{format(month.ratio, 1)} к 1</b></span></div>
          </div>
          <p className="small-note">Потоки показаны отдельно. Их пересечение неизвестно.</p>
        </div>

        <aside className="panel peak-panel" aria-labelledby="peak-title">
          <div className="panel-heading">
            <div><h3 id="peak-title">Дни запуска</h3><p>Новые тёплые контакты в день</p></div>
            <span className="icon-tile"><TrendingUp size={21} aria-hidden="true" /></span>
          </div>
          <dl className="peak-list">
            {volumeScenarios.map(scenario => (
              <div key={scenario.id}>
                <dt>{scenario.label}</dt>
                <dd><strong>{scenario.contacts}</strong>{scenario.multiplier > 1 && <span>×{format(scenario.multiplier, 2)}</span>}</dd>
              </div>
            ))}
          </dl>
          <p className="peak-note">Пик обычно длится {launch.peakDays} дня. Максимум горячих заявок за день — <strong>{launch.maxHot}</strong>.</p>
        </aside>
      </div>
    </section>
  )
}

export function OperationsSection() {
  return (
    <section className="section operations-section" id="operations" aria-labelledby="operations-title">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><Clock3 size={16} aria-hidden="true" /> Текущая обработка</p>
            <h2 id="operations-title">Заявки приходят вечером</h2>
          </div>
          <p className="section-context">Сводные данные за весь период</p>
        </div>
        <div className="operations-grid">
          <article className="panel evening-panel">
            <span className="icon-tile"><MoonStar size={21} aria-hidden="true" /></span>
            <h3>Четыре часа основной нагрузки</h3>
            <p className="large-number">{evening.share}% <span>контактов</span></p>
            <div className="share-bar" aria-hidden="true"><span style={{ width: `${evening.share}%` }} /></div>
            <div className="share-legend"><span>{evening.interval}</span><span>{100 - evening.share}% в другое время</span></div>
            <p className="small-note">Отдел работает {staffing.openDays} дней в неделю.</p>
          </article>
          <article className="panel speed-panel">
            <h3>Первое касание</h3>
            <p className="large-number">{response.median}</p>
            <p className="small-note">Медианное время</p>
            <dl className="speed-stats">
              <div><dt>Ответ за 15 минут</dt><dd>{response.within15Minutes}%</dd></div>
              <div><dt>Ответ за 3 рабочих часа</dt><dd>{response.within3WorkingHours}%</dd></div>
              <div><dt><Bot size={16} aria-hidden="true" /> Сначала только автоматика</dt><dd>{response.automaticFirst}%</dd></div>
            </dl>
            <p className="small-note">Доля автоответов рассчитана по входящим сообщениям. Человек подключается позже или не подключается.</p>
          </article>
          <article className="panel contractor-panel">
            <h3>Команда подрядчика</h3>
            <p className="large-number">{format(contractor.shiftSize, 1)} <span>в смене в среднем</span></p>
            <dl>
              <div><dt>Менеджеров в штате</dt><dd>{contractor.headcount}</dd></div>
              <div><dt>Попыток звонка</dt><dd>{contractor.callsPerManager}</dd></div>
              <div><dt>Сообщений</dt><dd>{contractor.messagesPerManager}</dd></div>
              <div><dt>Телефон с гудками</dt><dd>{contractor.phoneMinutes} мин</dd></div>
              <div><dt>Зафиксированная активность</dt><dd>{format(contractor.recordedHours, 1)} ч</dd></div>
            </dl>
            <p className="small-note">Звонки, сообщения и время — на менеджера в день.</p>
          </article>
        </div>
        <div className="insight">
          <ArrowUpRight size={20} aria-hidden="true" />
          <p><strong>В пилоте стоит проверить график смен, очередь и качество обработки.</strong> Подрядчик фиксирует около {format(recordedActivity, 2)} ч активности в день. Сопоставимость этой оценки с полезными часами команды неизвестна.</p>
        </div>
      </div>
    </section>
  )
}

type FunnelKind = 'warm' | 'hot'

export function FunnelSection() {
  const [kind, setKind] = useState<FunnelKind>('warm')
  const values = [funnel.base, ...funnel[kind].values]
  const conversion = values[values.length - 1]
  const contrast = funnel.hot.values[2] - funnel.warm.values[2]

  return (
    <section className="section container" id="funnel" aria-labelledby="funnel-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Конверсия в оплату</p>
          <h2 id="funnel-title">Воронка продаж</h2>
        </div>
        <div className="segmented" role="group" aria-label="Тип входящего потока">
          {(['warm', 'hot'] as const).map(item =>
            <button type="button" key={item} aria-pressed={kind === item} onClick={() => setKind(item)}>{funnel[item].label}</button>,
          )}
        </div>
      </div>
      <div className="funnel-grid" aria-live="polite">
        <div className="panel funnel-panel">
          <div className="panel-heading">
            <div><h3>Из {funnel.base} {kind === 'warm' ? 'тёплых контактов' : 'горячих заявок'}</h3><p>Все значения от исходного потока</p></div>
          </div>
          <ol className="funnel-bars" aria-label="Этапы воронки">
            {funnel.stages.map((label, index) => (
              <li key={label}>
                <div className="funnel-row"><span>{label}</span><strong data-testid="funnel-value">{values[index]}</strong></div>
                <div className="funnel-track" aria-hidden="true"><span style={{ width: `${values[index]}%` }} /></div>
              </li>
            ))}
          </ol>
        </div>
        <aside className="panel funnel-summary">
          <p className="eyebrow">Полная оплата за 14 дней</p>
          <p className="funnel-conversion" data-testid="conversion">{conversion}%</p>
          <p>{kind === 'warm' ? 'тёплых контактов' : 'горячих заявок'} полностью оплатили программу.</p>
          <div className="funnel-insight">
            <strong>+{contrast} п. п. у горячих заявок</strong>
            <p>{funnel.hot.values[2]}% против {funnel.warm.values[2]}% у тёплых контактов. Это аргумент за приоритет горячих заявок в пилоте.</p>
          </div>
        </aside>
      </div>
    </section>
  )
}
