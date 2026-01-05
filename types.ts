
export type EditMode = 'REMOVE';

export interface ProcessedImage {
  original: string;
  processed: string;
  mode: EditMode;
  timestamp: number;
}

export interface TransformationOption {
  id: EditMode;
  label: string;
  icon: string;
  prompt: string;
}
