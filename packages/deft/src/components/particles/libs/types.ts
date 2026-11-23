export interface FigureRow {
  left: number;
  right: number;
  row: number;
}

export interface Particle {
  edge: number;
  reach: number;
  row: number;
  side: number;
  slope: number;
  speed: number;
  travel: number;
}

export interface ParticleFigure {
  cells: number;
  dots: FigureDot[];
  rows: FigureRow[];
  shiftX: number;
  shiftY: number;
}

export interface ParticleScene {
  height: number;
  originX: number;
  originY: number;
  particles: Particle[];
  pitch: number;
  width: number;
  wind: number;
}

interface FigureDot {
  column: number;
  row: number;
  scale: number;
}
