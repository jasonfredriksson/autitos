interface AutitosTestState {
  gameStarted: boolean;
  paused: boolean;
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
