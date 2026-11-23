export interface Shot {
  clip?: ShotClip;
  follow?: string;
  name: string;
  path: string;
  scrollToBottom?: boolean;
  search?: string;
}

interface ShotClip {
  height: number;
  width: number;
  x: number;
  y: number;
}
