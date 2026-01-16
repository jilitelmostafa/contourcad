export type UnitType = 'm' | 'ft';
export type DrawingType = 'rect' | 'polygon';
export type DetailLevel = 'standard' | 'lidar';
export type LabelMode = 'bold' | 'all' | 'none';

export interface AppOptions {
  interval: number;
  unit: UnitType;
  showRoads: boolean;
  colorPalette: string;
  reverseColors: boolean;
  boldInterval: number;
  labelMode: LabelMode;
  detailLevel: DetailLevel;
  drawingType: DrawingType;
}

export type ModalType = 'pricing' | 'menu' | 'samples' | 'download' | 'error' | 'faq' | null;

export interface SampleFile {
  name: string;
  format: string;
  url: string;
  icon: any;
}

export interface LatLngBounds {
    _northEast: { lat: number, lng: number };
    _southWest: { lat: number, lng: number };
}