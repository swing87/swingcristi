import { AspectRatio, ImageStyle } from './types';

export const MODEL_NAME = 'gemini-2.5-flash-image'; // Nano Banana mapping per instructions

export const DEFAULT_ASPECT_RATIO = AspectRatio.Square;
export const DEFAULT_STYLE = ImageStyle.Realistic;
export const DEFAULT_IMAGE_COUNT = 1;

export const PLACEHOLDER_IMAGE = 'https://picsum.photos/800/800';

export const CREATIVITY_MARKS = [
  { value: 0, label: '严谨' },
  { value: 50, label: '平衡' },
  { value: 100, label: '狂野' },
];

export const IMAGE_COUNT_OPTIONS = [1, 2, 3, 4];