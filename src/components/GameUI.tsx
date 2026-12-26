import React from 'react';
import { CANVAS_HEIGHT, CANVAS_WIDTH } from '../utils/constants';

interface GameUIProps {
  lastPoints?: number;
  position: { x: number; y: number };
}

export function GameUI({ lastPoints, position }: GameUIProps) {
  if (!lastPoints || lastPoints <= 0) return null;

  const leftPercent = (position.x / CANVAS_WIDTH) * 100;
  const topPercent = ((position.y - 40) / CANVAS_HEIGHT) * 100;

  return (
    <div
      className="game-score-popup"
      style={{
        left: `${leftPercent}%`,
        top: `${topPercent}%`,
      }}
    >
      +{lastPoints}
    </div>
  );
}
