export interface Shot {
  clip?: ShotClip;
  follow?: string;
  name: string;
  path: string;
}

interface ShotClip {
  height: number;
  width: number;
  x: number;
  y: number;
}
