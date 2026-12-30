import { Locator } from '@playwright/test';
import { HealablePage } from 'playwright-self-healing';
import { BasePage } from '../base/BasePage';

export interface AutitosTestState {
  gameStarted: boolean;
  paused: boolean;
  x: number;
  y: number;
  speed: number;
  velocityX: number;
  score: number;
  grounded: boolean;
}

export class GamePage extends BasePage {
  constructor(healablePage: HealablePage) {
    super(healablePage);
  }

  // Interactive — healing active, used by action methods
  get startButton() {
    return this.healablePage.getByRole('button', { name: 'START GAME' });
  }

  // Read-only — plain Locators for expect(), count(), isVisible(), first(), nth()
  get canvas(): Locator {
    return this.page.locator('canvas.game-canvas');
  }

  get title(): Locator {
    return this.page.getByRole('heading', { name: 'TOYO VAN THROUGH THE DESERT' });
  }

  get subtitle(): Locator {
    return this.page.getByRole('heading', { name: 'A game by Jason Playing Games' });
  }

  get instructions(): Locator {
    return this.page.locator('.game-instructions');
  }

  get startButtonLocator(): Locator {
    return this.page.getByRole('button', { name: 'START GAME' });
  }

  get instructionItems(): Locator {
    return this.page.locator('.game-instructions li');
  }

  get speedUnit(): Locator {
    return this.page.getByText('KM/H');
  }

  get nitroLabel(): Locator {
    return this.page.getByText('NITRO', { exact: true });
  }

  get airTimeLabel(): Locator {
    return this.page.getByText('AIR TIME');
  }

  get scoreReadout(): Locator {
    return this.page.locator('.text-yellow-400.font-digital');
  }

  get scoreLabel(): Locator {
    return this.page.getByText('SCORE', { exact: true });
  }

  get pauseDialog(): Locator {
    return this.page.getByRole('dialog', { name: 'Paused' });
  }

  get resumeButton(): Locator {
    return this.page.getByRole('button', { name: 'RESUME' });
  }

  get restartButton(): Locator {
    return this.page.getByRole('button', { name: 'RESTART' });
  }

  async navigate() {
    await this.navigateTo('/');
    await this.canvas.waitFor({ state: 'visible' });
  }

  async startGame() {
    await this.startButton.click();
  }

  async holdKey(key: string, durationMs: number) {
    await this.page.keyboard.down(key);
    await this.page.waitForTimeout(durationMs);
    await this.page.keyboard.up(key);
  }

  async readTestState(): Promise<AutitosTestState> {
    return this.page.evaluate(() => {
      const state = window.__autitosTestState;
      if (!state) {
        throw new Error('window.__autitosTestState is not available');
      }
      return state;
    });
  }

  meta(selector: string) {
    return this.page.locator(selector);
  }

}
