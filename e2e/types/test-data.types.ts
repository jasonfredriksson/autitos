export interface TestData {
  app: {
    title: string;
    subtitle: string;
    startButton: string;
    instructionsHeading: string;
    documentTitle: string;
  };
  canvas: {
    width: number;
    height: number;
  };
  controls: {
    accelerate: string;
    reverse: string;
    nitro: string;
  };
  hud: {
    speedUnit: string;
    nitroLabel: string;
    airTimeLabel: string;
    initialScore: string;
  };
  timing: {
    accelerateMs: number;
  };
}
