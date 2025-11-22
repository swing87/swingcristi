export interface ImageAsset {
  id: string;
  data: string; // Base64 string
  type: 'base' | 'product' | 'result';
  timestamp: number;
}

export enum AspectRatio {
  Square = '1:1',
  Portrait = '3:4',
  Landscape = '4:3',
  Mobile = '9:16',
  Widescreen = '16:9'
}

export enum ImageStyle {
  Realistic = '电商写实',
  Cyberpunk = '赛博朋克',
  Minimalist = '极简主义',
  Nature = '自然光影',
  Studio = '摄影棚大片',
  Luxury = '奢华质感'
}

export interface FusionConfig {
  aspectRatio: AspectRatio;
  creativity: number; // 0-100, maps to temperature
  style: ImageStyle;
  imageCount: number; // Added field for number of images to generate
  prompt?: string;
}

export interface GenerationState {
  isGenerating: boolean;
  error: string | null;
}