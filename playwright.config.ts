import { defineConfig, devices } from '@playwright/test'

const localUrl = 'http://127.0.0.1:4173/novaskill/'
const publishedUrl = process.env.PLAYWRIGHT_BASE_URL

export default defineConfig({
  testDir: './tests',
  reporter: 'list',
  use: {
    baseURL: publishedUrl || localUrl,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: '1440×900', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: '768×1024', use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 }, hasTouch: true } },
    { name: '390×844', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
    { name: '360×800', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 800 } } },
  ],
  webServer: publishedUrl ? undefined : {
    command: 'npm run preview -- --port 4173 --strictPort --base /novaskill/',
    url: localUrl,
    reuseExistingServer: false,
  },
})
