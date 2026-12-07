import type { CSSProperties } from 'react';

export interface FlyingPostersItem {
  image: string;
  link?: string;
  alt?: string;
  title?: string;
  subtitle?: string;
  highlight?: string;
  date?: string;
  description?: string;
}

export interface FlyingPostersProps {
  items?: Array<string | FlyingPostersItem>;
  planeWidth?: number;
  planeHeight?: number;
  distortion?: number;
  scrollEase?: number;
  cameraFov?: number;
  cameraZ?: number;
  gap?: number;
  columns?: number;
  columnGap?: number;
  alternate?: boolean;
  radius?: number;
  rotation?: number;
  axis?: 'vertical' | 'horizontal' | 'diagonal';
  speed?: number;
  lean?: number;
  fade?: number;
  shading?: number;
  wheel?: boolean;
  drag?: boolean;
  pageScroll?: number;
  accentColor?: string;
  onItemClick?: (item: FlyingPostersItem, index: number) => void;
  className?: string;
  style?: CSSProperties;
}

declare function FlyingPosters(props: FlyingPostersProps): JSX.Element;
export default FlyingPosters;
