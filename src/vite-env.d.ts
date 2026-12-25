/// <reference types="vite/client" />

interface AutitosTestState {
  gameStarted: boolean;
  x: number;
  y: number;
  speed: number;
  velocityX: number;
  score: number;
  grounded: boolean;
}

interface Window {
  __autitosTestState?: AutitosTestState;
}
