import React from 'react';

interface DashboardProps {
  speed: number;
  nitro: number;
  nitroActive: boolean;
  maxSpeed: number;
  score: number;
  airTime: { current: number; max: number };
}

const NITRO_PIP_COUNT = 4;

export function Dashboard({ speed, nitro, nitroActive, maxSpeed, score, airTime }: DashboardProps) {
  const cruiseMax = Math.max(maxSpeed, 1);
  const gaugeMax = cruiseMax * 1.5;
  const displaySpeed = Math.round(speed);
  const gaugeFill = Math.min(speed / gaugeMax, 1);
  const nitroPipSize = 100 / NITRO_PIP_COUNT;

  return (
    <div className="game-dashboard font-mono">
      <div className="relative game-dashboard-gauge">
        <div className="absolute inset-0 bg-black rounded-full shadow-inner" />
        <svg className="transform -rotate-90" viewBox="0 0 100 100">
          {[...Array(8)].map((_, i) => (
            <line
              key={i}
              x1="50"
              y1="10"
              x2="50"
              y2="15"
              stroke="#666"
              strokeWidth="2"
              transform={`rotate(${i * 45}, 50, 50)`}
            />
          ))}
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="#333"
            strokeWidth="8"
          />
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="url(#speedGradient)"
            strokeWidth="8"
            strokeDasharray={`${gaugeFill * 251.2} 251.2`}
          />
          <defs>
            <linearGradient id="speedGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ff6b6b" />
              <stop offset="100%" stopColor="#ffd93d" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className="text-red-400 text-2xl font-bold font-digital tabular-nums">
            {displaySpeed}
          </span>
          <span className="text-gray-300 text-xs mt-1">KM/H</span>
        </div>
      </div>

      <div className="flex flex-col items-center mx-2 bg-black/30 px-3 py-2 rounded-lg">
        <div className="text-gray-300 text-xs tracking-widest mb-1">SCORE</div>
        <div className="text-yellow-400 text-3xl font-bold font-digital tabular-nums">
          {score.toString().padStart(6, '0')}
        </div>
        <div className="bg-blue-900/50 px-3 py-1 rounded flex flex-col items-center">
          <span className="text-blue-300 text-sm">AIR TIME</span>
          <div className="flex gap-2 items-center">
            <span className="text-blue-200 font-digital tabular-nums">
              {airTime.current.toFixed(1)}s
            </span>
            <span className="text-blue-300 text-xs">MAX</span>
            <span className="text-blue-200 font-digital tabular-nums">
              {airTime.max.toFixed(1)}s
            </span>
          </div>
        </div>
      </div>

      <div className="game-dashboard-nitro">
        <div className="mb-2 text-center text-gray-300 text-sm font-bold tracking-wider">
          NITRO
        </div>
        <div className="h-6 bg-gray-900 rounded-full overflow-hidden border border-gray-700 shadow-inner">
          <div
            className={`h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 
                      transition-all duration-200 relative ${nitroActive ? 'animate-pulse' : ''}`}
            style={{ width: `${nitro}%` }}
          >
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="absolute h-full w-4 bg-white/10 -skew-x-45"
                  style={{
                    left: `${i * 30}%`,
                    transform: 'skew(-45deg) translateX(-50%)',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="mt-3 flex justify-between px-2">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full ${
                nitro > i * nitroPipSize
                  ? `bg-gradient-to-br from-blue-400 to-purple-500 ${nitroActive ? 'animate-pulse' : ''}`
                  : 'bg-gray-600'
              } shadow-lg`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
