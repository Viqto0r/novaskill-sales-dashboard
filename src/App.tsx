import { useState } from 'react'
import { ArrowUpRight, CalendarDays, Clock3, Layers3, UsersRound, Zap } from 'lucide-react'
import { flowGrowth, format, monthlyMetrics, signedPercent, staffingPlan } from './analytics'
import { report } from './data'
import { FunnelSection, OperationsSection, VolumeSection } from './ReportSections'
import { StaffingSection } from './StaffingSection'

function Brand() {
  return (
    <a className="brand" href="#top" aria-label="NovaSkill — к началу отчёта">
      <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
      <span>NovaSkill<span className="brand-dot">.</span></span>
    </a>
  )
}

const latestMonth = report.months.length - 1
const plan = staffingPlan(report.staffing.requiredHours)

export function App() {
  const [monthIndex, setMonthIndex] = useState(latestMonth)
  const month = monthlyMetrics(monthIndex)

  return (
    <>
      <a className="skip-link" href="#main">К содержанию</a>
      <header className="site-header" id="top">
        <div className="container header-content">
          <Brand />
          <nav aria-label="Разделы отчёта">
            <a href="#flow">Поток</a>
            <a href="#funnel">Воронка</a>
            <a href="#staffing">Штат</a>
            <a href="#decision">Решение</a>
          </nav>
          <span className="header-note"><Layers3 size={15} aria-hidden="true" /> Отчёт для руководства</span>
        </div>
      </header>

      <main id="main">
        <section className="hero" aria-labelledby="report-title">
          <div className="container">
            <div className="hero-layout">
              <div className="hero-copy">
                <p className="eyebrow"><CalendarDays size={16} aria-hidden="true" /> {report.period}</p>
                <h1 id="report-title">Свой отдел <br />продаж<span className="accent">?</span></h1>
                <p className="hero-description">
                  NovaSkill продаёт онлайн-программы через вебинары. С июня тёплый поток вырос на {format(flowGrowth.warm, 1)}%, а медиана первого касания составляет {report.response.median}.
                </p>
              </div>
              <aside className="hero-verdict" aria-label="Краткая рекомендация">
                <span className="verdict-icon"><ArrowUpRight size={24} aria-hidden="true" /></span>
                <p className="eyebrow verdict-label">Рекомендация</p>
                <h2>Начать с пилота</h2>
                <p>Поручить своей команде горячие заявки и вечерний поток. Оставить подрядчика для подстраховки в дни запуска.</p>
                <a className="verdict-link" href="#decision">Показать рекомендацию</a>
              </aside>
            </div>

            <dl className="hero-metrics" aria-label="Ключевые показатели" aria-live="polite">
              <div>
                <dt><UsersRound size={17} aria-hidden="true" /> Тёплые контакты</dt>
                <dd><strong data-testid="warm-kpi">{month.warm}</strong><span> / день</span></dd>
                <dd className="metric-note" data-testid="warm-comparison">
                  {month.warmGrowth === null ? month.label : <><b>{signedPercent(month.warmGrowth)}</b> к пред. месяцу · {month.label}</>}
                </dd>
              </div>
              <div>
                <dt><Zap size={17} aria-hidden="true" /> Горячие заявки</dt>
                <dd><strong data-testid="hot-kpi">{month.hot}</strong><span> / день</span></dd>
                <dd className="metric-note">
                  {month.hotGrowth === null ? month.label : <><b>{signedPercent(month.hotGrowth)}</b> к пред. месяцу · {month.label}</>}
                </dd>
              </div>
              <div>
                <dt><Clock3 size={17} aria-hidden="true" /> Вечерний поток</dt>
                <dd><strong>{report.evening.share}%</strong></dd>
                <dd className="metric-note">{report.evening.interval} · весь период</dd>
              </div>
              <div>
                <dt><UsersRound size={17} aria-hidden="true" /> Минимум в смене</dt>
                <dd><strong>{plan.minShift}</strong><span> менеджеров</span></dd>
                <dd className="metric-note">Расчёт для обычного дня</dd>
              </div>
            </dl>
          </div>
        </section>

        <VolumeSection monthIndex={monthIndex} onMonthChange={setMonthIndex} />
        <OperationsSection />
        <FunnelSection />
        <StaffingSection />

        <section className="decision" id="decision" tabIndex={-1} aria-labelledby="decision-title">
          <div className="container">
            <div className="decision-intro">
              <div>
                <p className="eyebrow">Итоговое решение</p>
                <h2 id="decision-title">Переходить поэтапно</h2>
              </div>
              <p>Собственная команда может дать больше контроля над сменами, очередью заявок и качеством. Проверить эффект лучше в пилоте с измеримыми результатами.</p>
            </div>

            <ol className="roadmap">
              <li><span>01</span><h3>Запустить пилот</h3><p>Поставить в приоритет горячие заявки и усилить часы {report.evening.interval}. Планировать {plan.minShift} менеджеров в смене, {plan.fiveDayHeadcount} в штате 5/2 или {plan.reserveHeadcount.join('–')} с резервом. На дни запуска оставить возможность усиления подрядчиком.</p></li>
              <li><span>02</span><h3>Сравнить до и после</h3><p>Отслеживать медиану первого касания, долю ответов за 15 минут и 3 рабочих часа, долю автоматических ответов, качество диалогов и оплату за 14 дней по каждому потоку.</p></li>
              <li><span>03</span><h3>Принять решение о масштабе</h3><p>Сопоставить результаты пилота и подрядчика на сравнимой нагрузке. Решать вопрос о полном переходе после оценки операционных показателей и экономики.</p></li>
            </ol>

            <div className="decision-caveat">
              <strong>Экономика перехода</strong>
              <p>Для оценки экономии, ROI и окупаемости нужны стоимость подрядчика, зарплаты, стоимость найма, выручка, средний чек и маржинальность. Эти данные отсутствуют.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-content">
          <Brand />
          <p>Учебные данные · {report.sources.join(', ')} · {report.period}</p>
          <a className="back-top" href="#top">Наверх</a>
        </div>
      </footer>
    </>
  )
}
