import type { Page } from '@playwright/test'

export const waitForStartHydration = (page: Page) =>
  page.waitForFunction(() => !Reflect.has(window, '$_TSR'))
