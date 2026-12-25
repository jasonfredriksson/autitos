import { test, expect } from './fixtures';
import { GamePage } from '../pages/game/GamePage';

test.describe('Autitos smoke', () => {
  test('loads cleanly with no console or page errors', async ({ healablePage, testData }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    healablePage.page.on('console', (message) => {
      if (message.type() === 'error') {
        consoleErrors.push(message.text());
      }
    });
    healablePage.page.on('pageerror', (error) => {
      pageErrors.push(error.message);
    });

    const gamePage = new GamePage(healablePage);

    await test.step('Open the game', async () => {
      await gamePage.navigate();
    });

    await test.step('Verify the title screen rendered', async () => {
      await expect(gamePage.title).toBeVisible();
      await expect(gamePage.title).toHaveText(testData.app.title);
      await expect(gamePage.subtitle).toHaveText(testData.app.subtitle);
      await expect(gamePage.instructions).toBeVisible();
      await expect(gamePage.instructions).toContainText(testData.app.instructionsHeading);
      expect(await gamePage.instructions.isVisible()).toBe(true);
      expect(await gamePage.instructionItems.count()).toBe(2);
      await expect(gamePage.instructionItems.first()).toContainText('accelerate or reverse');
      await expect(gamePage.instructionItems.nth(1)).toContainText('Nitro');
    });

    await test.step('Confirm the page produced no console or runtime errors', async () => {
      expect(pageErrors, pageErrors.join('\n')).toEqual([]);
      expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);
    });
  });

  test('renders a canvas with a non-zero bounding box', async ({ healablePage, testData }) => {
    const gamePage = new GamePage(healablePage);

    await test.step('Open the game', async () => {
      await gamePage.navigate();
    });

    await test.step('Measure the canvas', async () => {
      await expect(gamePage.canvas).toBeVisible();
      expect(await gamePage.canvas.count()).toBe(1);

      const box = await gamePage.canvas.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThan(0);
      expect(box!.height).toBeGreaterThan(0);
      expect(box!.width).toBe(testData.canvas.width);
      expect(box!.height).toBe(testData.canvas.height);
    });
  });

  test('starts the game and advances state from keyboard controls', async ({
    healablePage,
    testData,
  }) => {
    const pageErrors: string[] = [];
    healablePage.page.on('pageerror', (error) => {
      pageErrors.push(error.message);
    });

    const gamePage = new GamePage(healablePage);

    await test.step('Open the game', async () => {
      await gamePage.navigate();
    });

    await test.step('Confirm the pre-start HUD', async () => {
      await expect(gamePage.speedUnit).toBeVisible();
      await expect(gamePage.nitroLabel).toBeVisible();
      await expect(gamePage.airTimeLabel).toBeVisible();
      await expect(gamePage.scoreReadout).toHaveText(testData.hud.initialScore);
      const before = await gamePage.readTestState();
      expect(before.gameStarted).toBe(false);
      expect(before.speed).toBe(0);
    });

    await test.step('Start the game', async () => {
      await gamePage.startGame();
      await expect(gamePage.instructions).toHaveCount(0);
      await expect(gamePage.startButtonLocator).toHaveCount(0);
    });

    const started = await gamePage.readTestState();

    await test.step('Accelerate with the right arrow', async () => {
      await gamePage.holdKey(testData.controls.accelerate, testData.timing.accelerateMs);
    });

    await test.step('Verify game state advanced without crashing', async () => {
      const after = await gamePage.readTestState();
      expect(after.gameStarted).toBe(true);
      expect(after.speed).toBeGreaterThan(started.speed);
      expect(after.x).toBeGreaterThan(started.x);
      expect(pageErrors, pageErrors.join('\n')).toEqual([]);
      await expect(gamePage.canvas).toBeVisible();
    });
  });
});
