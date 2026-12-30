import { test, expect } from './fixtures';
import { GamePage } from '../pages/game/GamePage';

test.describe('Social metadata', () => {
  test('publishes a description and an Open Graph image', async ({ healablePage }) => {
    const game = new GamePage(healablePage);
    await game.navigate();

    await expect(game.meta('meta[name="description"]')).toHaveAttribute(
      'content',
      'Autitos: drive a toy van through the desert.',
    );
    await expect(game.meta('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://jasonautomates.com/og-image.png',
    );
    await expect(game.meta('meta[property="og:title"]')).toHaveAttribute(
      'content',
      'Toyo Van Through the Desert',
    );
  });
});
