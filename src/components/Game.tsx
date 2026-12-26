import React, { useEffect, useRef, useState } from 'react';
import { useGameLoop } from '../hooks/useGameLoop';
import { generateTerrainSegment } from '../utils/terrain';
import { Truck } from '../utils/truck';
import { GameUI } from './GameUI';
import { Dashboard } from './Dashboard';
import { useGameControls } from '../hooks/useGameControls';
import { CANVAS_HEIGHT, CANVAS_WIDTH, SEGMENT_WIDTH, SEGMENTS_TO_KEEP } from '../utils/constants';
import { SkyManager } from '../utils/sky';
import '../styles/game.css';

const TRUCK_START = { x: 150, y: 200 };

function createInitialTerrain() {
  const segments = [];
  for (let i = 0; i < SEGMENTS_TO_KEEP; i++) {
    segments.push(
      generateTerrainSegment(
        i * SEGMENT_WIDTH,
        (i + 1) * SEGMENT_WIDTH,
        50,
        CANVAS_HEIGHT,
        segments[i - 1]?.[segments[i - 1].length - 1]
      )
    );
  }
  return segments;
}

export function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastPointsTimeoutRef = useRef<number>();
  const [truck] = useState(() => new Truck(TRUCK_START.x, TRUCK_START.y));
  const [score, setScore] = useState(0);
  const [lastPoints, setLastPoints] = useState(0);
  const [skyManager] = useState(() => new SkyManager());
  const [terrainSegments, setTerrainSegments] = useState(createInitialTerrain);
  const [gameStarted, setGameStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [stageSize, setStageSize] = useState({ width: CANVAS_WIDTH, height: CANVAS_HEIGHT });

  const keys = useGameControls();
  const [, setAirTime] = useState(0);

  const publishTestState = () => {
    window.__autitosTestState = {
      gameStarted,
      paused,
      x: truck.x,
      y: truck.y,
      speed: truck.getSpeed(),
      velocityX: truck.velocity.x,
      score: truck.getScore().totalScore,
      grounded: truck.grounded,
    };
  };

  useEffect(() => {
    publishTestState();
  });

  const clearLastPointsSoon = () => {
    if (lastPointsTimeoutRef.current) {
      window.clearTimeout(lastPointsTimeoutRef.current);
    }
    lastPointsTimeoutRef.current = window.setTimeout(() => setLastPoints(0), 1000);
  };

  const startGame = () => {
    setPaused(false);
    setGameStarted(true);
  };

  const resetRun = () => {
    truck.reset(TRUCK_START.x, TRUCK_START.y);
    skyManager.reset();
    setTerrainSegments(createInitialTerrain());
    setScore(0);
    setLastPoints(0);
    setAirTime(0);
    setPaused(false);
    setGameStarted(false);
  };

  useEffect(() => {
    const fitStage = () => {
      const container = document.querySelector('.game-container');
      if (!container) return;

      const styles = getComputedStyle(container);
      const paddingX = parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight);
      const paddingY = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom);
      const title = container.querySelector('.game-title');
      const subtitle = container.querySelector('.game-subtitle');
      const titleBlock = gameStarted
        ? 0
        : (title?.getBoundingClientRect().height ?? 0) +
          (subtitle?.getBoundingClientRect().height ?? 0) +
          28;
      const hudReserve = gameStarted ? 186 : 0;

      const availW = Math.max(160, window.innerWidth - paddingX);
      const availH = Math.max(120, window.innerHeight - paddingY - titleBlock - hudReserve);
      const scale = Math.min(availW / CANVAS_WIDTH, availH / CANVAS_HEIGHT, 1);
      setStageSize({
        width: Math.round(CANVAS_WIDTH * scale),
        height: Math.round(CANVAS_HEIGHT * scale),
      });
    };

    fitStage();
    window.addEventListener('resize', fitStage);
    return () => window.removeEventListener('resize', fitStage);
  }, [gameStarted]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!gameStarted) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startGame();
        }
        return;
      }

      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        setPaused(current => !current);
        return;
      }

      if (paused && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        setPaused(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameStarted, paused]);

  useEffect(() => {
    return () => {
      if (lastPointsTimeoutRef.current) {
        window.clearTimeout(lastPointsTimeoutRef.current);
      }
    };
  }, []);

  const update = (deltaTime: number) => {
    publishTestState();
    if (!canvasRef.current || !gameStarted || paused) return;

    skyManager.update(deltaTime);

    const useNitro = keys.has(' ');
    if (keys.has('ArrowRight') || keys.has('ArrowLeft')) {
      truck.scoringEnabled = true;
    }
    if (keys.has('ArrowRight')) truck.accelerate(deltaTime, useNitro);
    if (keys.has('ArrowLeft')) truck.reverse(deltaTime);
    if (!keys.has('ArrowRight') && !keys.has('ArrowLeft')) truck.idle(deltaTime);

    const allTerrainPoints = terrainSegments.flat();
    truck.update(deltaTime, allTerrainPoints);
    setAirTime(truck.getAirTime());

    const currentScore = truck.getScore();
    if (currentScore.lastTrickScore > 0 && currentScore.lastTrickScore !== lastPoints) {
      setLastPoints(currentScore.lastTrickScore);
      clearLastPointsSoon();
    }

    setScore(currentScore.totalScore);

    const lastSegment = terrainSegments[terrainSegments.length - 1];
    if (truck.x > lastSegment[0].x) {
      setTerrainSegments(prev => {
        const newSegments = [...prev.slice(1)];
        const lastPoint = prev[prev.length - 1][prev[prev.length - 1].length - 1];
        newSegments.push(
          generateTerrainSegment(
            lastSegment[0].x + SEGMENT_WIDTH,
            lastSegment[0].x + SEGMENT_WIDTH * 2,
            50,
            CANVAS_HEIGHT,
            lastPoint
          )
        );
        return newSegments;
      });
    }
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    if (!canvasRef.current) return;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.save();

    const cameraX = Math.max(0, truck.x - CANVAS_WIDTH / 3);
    ctx.translate(-cameraX, 0);

    const { top, bottom } = skyManager.getSkyGradient();
    const gradient = ctx.createLinearGradient(cameraX, 0, cameraX, CANVAS_HEIGHT);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(cameraX, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const stars = skyManager.getStars();
    stars.forEach(star => {
      const x = cameraX + star.x * CANVAS_WIDTH;
      const y = star.y * CANVAS_HEIGHT;
      const alpha = star.brightness;

      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.arc(x, y, 1, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.beginPath();
    const allTerrainPoints = terrainSegments.flat();
    ctx.moveTo(allTerrainPoints[0].x, allTerrainPoints[0].y);

    allTerrainPoints.forEach((point, index) => {
      if (index > 0) {
        ctx.lineTo(point.x, point.y);
      }
    });

    ctx.lineTo(allTerrainPoints[allTerrainPoints.length - 1].x, CANVAS_HEIGHT);
    ctx.lineTo(allTerrainPoints[0].x, CANVAS_HEIGHT);
    ctx.closePath();

    const terrainPattern = ctx.createPattern(createTerrainTexture(), 'repeat');
    if (terrainPattern) {
      ctx.fillStyle = terrainPattern;
      ctx.fill();
    }

    truck.draw(ctx);
    ctx.restore();
  };

  const createTerrainTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, 0, 128, 128);

    for (let x = 0; x < 128; x++) {
      for (let y = 0; y < 128; y++) {
        if (Math.random() < 0.1) {
          ctx.fillStyle = `rgba(139, 69, 19, ${0.1 + Math.random() * 0.2})`;
          ctx.fillRect(x, y, 2, 2);
        }
      }
    }

    ctx.strokeStyle = 'rgba(160, 82, 45, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * 128, 0);
      ctx.lineTo(Math.random() * 128, 128);
      ctx.stroke();
    }

    return canvas;
  };

  useGameLoop(canvasRef, update, draw);

  return (
    <div className={`game-container${gameStarted ? ' is-playing' : ''}`}>
      <h1 className="game-title">TOYO VAN THROUGH THE DESERT</h1>
      <h2 className="game-subtitle">A game by Jason Playing Games</h2>
      <div className="game-playfield">
        <div
          className="game-canvas-container"
          style={{ width: stageSize.width, height: stageSize.height }}
        >
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="game-canvas"
          />
          {!gameStarted && (
            <div className="game-instructions">
              <h2>How to Play</h2>
              <ul>
                <li>Use LEFT and RIGHT to accelerate or reverse</li>
                <li>Press SPACE to activate Nitro</li>
                <li>Stay airborne to score points</li>
              </ul>
              <p className="game-instructions-hint">Press ENTER or SPACE to start</p>
              <button
                className="start-button"
                onClick={startGame}
              >
                START GAME
              </button>
            </div>
          )}
          {gameStarted && paused && (
            <div className="game-instructions game-pause" role="dialog" aria-label="Paused">
              <h2>Paused</h2>
              <p className="game-instructions-hint">Press ENTER to resume or ESC to toggle pause</p>
              <div className="game-pause-actions">
                <button className="start-button" onClick={() => setPaused(false)}>
                  RESUME
                </button>
                <button className="start-button start-button-secondary" onClick={resetRun}>
                  RESTART
                </button>
              </div>
            </div>
          )}
          <GameUI
            lastPoints={paused ? 0 : lastPoints}
            position={{
              x: truck.x - Math.max(0, truck.x - CANVAS_WIDTH / 3),
              y: truck.y
            }}
          />
        </div>
        {gameStarted && (
          <Dashboard
            speed={truck.getSpeed()}
            nitro={truck.nitroFuel}
            nitroActive={truck.nitroActive}
            maxSpeed={truck.MAX_SPEED}
            score={score}
            airTime={truck.getAirTime()}
          />
        )}
      </div>
    </div>
  );
}
