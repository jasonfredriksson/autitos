# 🚗 Retro Truck Racing Game

[![CI](https://github.com/jasonfredriksson/autitos/actions/workflows/ci.yml/badge.svg)](https://github.com/jasonfredriksson/autitos/actions/workflows/ci.yml)

A stylish side-scrolling truck racing game with dynamic terrain generation and day/night cycles.

## 🎮 Features

- **Dynamic Terrain Generation**: Procedurally generated terrain with:
  - Smooth hills and valleys
  - Strategic flat sections
  - Dramatic jumps and drops
  - Natural terrain transitions

- **Day/Night Cycle**: 
  - Beautiful sky transitions
  - Twinkling stars at night
  - Stunning sunrise and sunset effects
  - 20-minute full cycle

- **Physics-Based Gameplay**:
  - Realistic truck physics
  - Suspension system
  - Air control
  - Nitro boost system

- **Scoring System**:
  - Air-time based scoring
  - 1000 points per second of air time
  - Minimum threshold of 0.2 seconds
  - Clean reset between jumps

## 🎯 How to Play

1. **Controls**:
   - Right Arrow: Accelerate
   - Left Arrow: Brake/Reverse
   - Up/Down Arrows: Rotate in air
   - Spacebar: Nitro boost

2. **Scoring**:
   - Get points by performing jumps
   - Longer air time = more points
   - Land safely to bank your points

## 🛠️ Technology Stack

- React
- TypeScript
- Vite
- Canvas API
- Custom Physics Engine

## 🚀 Development

1. Clone the repository:
   ```bash
   git clone https://github.com/jasonfredriksson/autitos.git
   ```

2. Install dependencies:
   ```bash
   cd autitos
   npm install
   ```

3. Run development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## Testing

Unit tests use Vitest and cover the pure game logic in `scoring.ts`, `terrain.ts`, `physics.ts`, `sky.ts`, and `constants.ts`.

```bash
npm run test:unit
```

End-to-end smoke tests use Playwright with a Page Object Model and [`playwright-self-healing`](https://github.com/jasonfredriksson/playwright-self-healing). Interactive controls go through `healablePage`; read-only assertions use plain Playwright locators.

```bash
npx playwright install chromium
npm run test:e2e
```

GitHub Actions runs the production build, unit tests, and Chromium E2E suite on every push and pull request.

## 🎨 Design Philosophy

The game combines retro aesthetics with modern gameplay mechanics, featuring:
- Smooth, responsive controls
- Dynamic difficulty through terrain generation
- Visual feedback through day/night cycles
- Engaging scoring system

## 🔜 Future Improvements

- [ ] Sound effects and background music
- [ ] Multiple vehicle types
- [ ] Upgrade system
- [ ] Multiplayer mode
- [ ] Leaderboards
- [ ] Additional terrain types
- [ ] Weather effects

## 📝 License

MIT License - feel free to use this code for your own projects!

## Social metadata

The page publishes a meta description and Open Graph tags, including an absolute preview image.
