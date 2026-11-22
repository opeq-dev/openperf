export interface MarkDot {
  column: number;
  row: number;
  scale: number;
}

export interface MarkRow {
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

export interface ParticleScene {
  height: number;
  originX: number;
  originY: number;
  particles: Particle[];
  pitch: number;
  width: number;
  wind: number;
}
