import { expect, test } from '@playwright/test'
import type { Locator } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const activate = (control: Locator, isMobile: boolean) => isMobile ? control.tap() : control.click()

test('отчёт загружается со всеми ресурсами и укладывается в ширину экрана', async ({ page }) => {
  const errors: string[] = []
  const resources: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('requestfailed', request => errors.push(`${request.url()} ${request.failure()?.errorText}`))
  page.on('response', response => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`)
    if (response.ok()) resources.push(response.request().resourceType())
  })

  const response = await page.goto('./', { waitUntil: 'networkidle' })
  expect(response?.ok()).toBe(true)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Свой отдел продаж?')
  await expect(page.getByRole('main').locator('section')).toHaveCount(6)
  expect(resources).toEqual(expect.arrayContaining(['script', 'stylesheet', 'font']))
  expect(errors).toEqual([])

  const clipped = await page.evaluate(() => {
    const viewport = document.documentElement.clientWidth
    return Array.from(document.querySelectorAll('main, main section, button, input, main a, .chart'))
      .filter(element => {
        const rect = element.getBoundingClientRect()
        return rect.left < -1 || rect.right > viewport + 1 || element.scrollWidth > element.clientWidth + 1
      })
      .map(element => element.getAttribute('aria-label') || element.className || element.textContent?.trim())
  })
  expect(clipped).toEqual([])
})

test('переключатель месяца меняет KPI, соотношение и выделение графика', async ({ page, isMobile }) => {
  await page.goto('./')
  const selector = page.getByRole('group', { name: 'Месяц отчёта' })
  await expect(selector.getByRole('button', { name: 'Август' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByTestId('warm-kpi')).toHaveText('176')
  await expect(page.getByTestId('hot-kpi')).toHaveText('18')

  for (const [month, warm, hot, ratio, warmGrowth] of [
    ['Июнь', '92', '9', '10,2 к 1', null],
    ['Июль', '127', '14', '9,1 к 1', '+38%'],
    ['Август', '176', '18', '9,8 к 1', '+38,6%'],
  ] as const) {
    await activate(selector.getByRole('button', { name: month }), isMobile)
    await expect(selector.getByRole('button', { name: month })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByTestId('warm-kpi')).toHaveText(warm)
    await expect(page.getByTestId('hot-kpi')).toHaveText(hot)
    await expect(page.getByTestId('flow-ratio')).toHaveText(ratio)
    await expect(page.getByRole('group', { name: `${month}, выбран` })).toBeVisible()
    const note = page.getByTestId('warm-comparison')
    if (warmGrowth) await expect(note).toContainText(warmGrowth)
    else await expect(note).toHaveText(month)
    await expect(page.getByText('Сводные данные за весь период')).toBeVisible()
  }
})

test('воронка обновляет этапы, длину полос и пояснение', async ({ page, isMobile }) => {
  await page.goto('./')
  const section = page.locator('#funnel')
  await expect(section.getByTestId('funnel-value')).toHaveText(['100', '64', '18', '7'])
  await expect(section.getByTestId('conversion')).toHaveText('7%')
  await expect(section.getByRole('heading', { name: 'Из 100 тёплых контактов' })).toBeVisible()
  await activate(section.getByRole('button', { name: 'Горячие заявки' }), isMobile)
  await expect(section.getByTestId('funnel-value')).toHaveText(['100', '82', '61', '43'])
  await expect(section.getByTestId('conversion')).toHaveText('43%')
  await expect(section.getByRole('heading', { name: 'Из 100 горячих заявок' })).toBeVisible()
  await expect(section.locator('.funnel-track span').last()).toHaveAttribute('style', 'width: 43%;')
  await activate(section.getByRole('button', { name: 'Тёплые контакты' }), isMobile)
  await expect(section.getByTestId('conversion')).toHaveText('7%')
})

test('калькулятор пересчитывает баланс, дефицит, резерв и пиковый сценарий', async ({ page, isMobile }) => {
  await page.goto('./')
  const add = page.getByRole('button', { name: 'Добавить одного менеджера' })
  const remove = page.getByRole('button', { name: 'Убрать одного менеджера' })
  const expectMetrics = async (count: string, capacity: string, individual: string, spare: string, load: string, status: string) => {
    await expect(page.getByTestId('manager-count')).toHaveText(count)
    await expect(page.getByTestId('capacity')).toHaveText(capacity)
    await expect(page.getByTestId('per-manager')).toHaveText(individual)
    await expect(page.getByTestId('spare')).toHaveText(spare)
    await expect(page.getByTestId('load')).toHaveText(load)
    await expect(page.getByTestId('load-status')).toHaveText(status)
  }

  await expectMetrics('7', '49 ч', '6,86 ч', '1 ч', '98%', 'Баланс')
  await activate(remove, isMobile)
  await expectMetrics('6', '42 ч', '8 ч', '6 ч', '114,3%', 'Дефицит')
  await activate(add, isMobile)
  await activate(add, isMobile)
  await activate(add, isMobile)
  await expectMetrics('9', '63 ч', '5,33 ч', '15 ч', '76,2%', 'Резерв')
  await activate(page.getByRole('button', { name: /Средний запуск/ }), isMobile)
  await expectMetrics('9', '63 ч', '12,73 ч', '51,5 ч', '181,8%', 'Дефицит')
  await activate(page.getByRole('button', { name: /Максимальный пик/ }), isMobile)
  await expectMetrics('9', '63 ч', '20,91 ч', '125,2 ч', '298,7%', 'Дефицит')
  const slider = page.getByRole('slider', { name: 'Менеджеров в смене' })
  const position = { x: 2, y: 22 }
  if (isMobile) await slider.tap({ position })
  else await slider.click({ position })
  await expect(page.getByTestId('manager-count')).toHaveText('1')
  await expect(remove).toBeDisabled()
})

test('рекомендация доступна с клавиатуры и ведёт к итоговому решению', async ({ page, isMobile }) => {
  await page.goto('./')
  const recommendation = page.getByRole('link', { name: 'Показать рекомендацию' })
  await activate(recommendation, isMobile)
  await expect(page).toHaveURL(/#decision$/)
  await expect(page.getByRole('heading', { name: 'Переходить поэтапно' })).toBeInViewport()

  await page.goto('./')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'К содержанию' })).toBeFocused()
  await recommendation.focus()
  await expect(recommendation).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#decision$/)
  await expect(page.getByRole('heading', { name: 'Переходить поэтапно' })).toBeInViewport()

  const july = page.getByRole('button', { name: 'Июль' })
  await july.focus()
  await page.keyboard.press('Space')
  await expect(page.getByTestId('warm-kpi')).toHaveText('127')
  const hot = page.getByRole('button', { name: 'Горячие заявки' })
  await hot.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('conversion')).toHaveText('43%')
  const slider = page.getByRole('slider', { name: 'Менеджеров в смене' })
  await slider.focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByTestId('manager-count')).toHaveText('8')
  await page.keyboard.press('End')
  await expect(page.getByTestId('manager-count')).toHaveText('31')
  await page.keyboard.press('Home')
  await expect(page.getByTestId('manager-count')).toHaveText('1')
})

test('axe проверяет доступность отчёта', async ({ page }) => {
  await page.goto('./')
  await page.evaluate(() => document.fonts.ready)
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(violations).toEqual([])
})

test('сохраняет первый экран и полную страницу для визуального аудита', async ({ page }, testInfo) => {
  const isDesktop = testInfo.project.name === '1440×900'
  test.skip(!isDesktop && testInfo.project.name !== '360×800')
  await page.goto('./')
  await page.evaluate(() => document.fonts.ready)
  const name = isDesktop ? 'desktop' : 'mobile'
  await page.screenshot({ path: testInfo.outputPath(`${name}-viewport.png`), animations: 'disabled', scale: 'css' })
  await page.screenshot({ path: testInfo.outputPath(`${name}-full.png`), animations: 'disabled', fullPage: true, scale: 'css' })
})
