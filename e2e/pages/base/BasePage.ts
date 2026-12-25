import { Page } from '@playwright/test';
import { HealablePage } from 'playwright-self-healing';

export class BasePage {
  protected readonly healablePage: HealablePage;
  protected readonly page: Page;
  protected readonly baseUrl: string;

  constructor(healablePage: HealablePage) {
    this.healablePage = healablePage;
    this.page = healablePage.page;
    this.baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:5173';
  }

  protected async navigateTo(path = '/') {
    await this.healablePage.goto(`${this.baseUrl}${path}`);
    await this.healablePage.waitForLoadState('load');
  }
}
