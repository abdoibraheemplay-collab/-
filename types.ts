
export type Language = 'en' | 'ar';
export type Theme = 'light' | 'dark' | 'system';

export interface Translation {
  [key: string]: {
    en: string;
    ar: string;
  };
}

export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT = '9:16',
  LANDSCAPE = '16:9',
}

export enum PosterStyle {
  REALISTIC = 'Realistic',
  CINEMATIC = 'Cinematic',
  DYNAMIC = 'Dynamic',
  GLASSY = 'Glassy / 3D Render',
  PIXAR_3D = 'Pixar 3D',
  DISNEY = 'Disney',
  CARTOON = 'Cartoon',
  HYPER_REALISTIC = 'Hyper Realistic',
  CYBERPUNK = 'Cyberpunk',
  MINIMAL_FLAT = 'Minimal Flat',
  ANIME = 'Anime',
  LUXURY = 'Product Luxury',
  POP_ART = 'Pop Art',
  FUTURISTIC = 'Futuristic',
  EDITORIAL = 'Editorial Magazine',
  STUDIO = 'Photo-real Studio Lighting',
}

export enum CopywritingTone {
  ATTRACTIVE = 'Attractive & Catchy',
  PROFESSIONAL = 'Professional Corporate',
  LUXURY = 'Luxury & Elegant',
  HUMOR = 'Funny & Witty',
  URGENT = 'Urgent / Sales',
}

export enum CopywritingDialect {
  MSA = 'Arabic (Fusha)',
  EGYPTIAN = 'Egyptian Dialect',
  ENGLISH = 'English',
}

export interface CopywritingResult {
  headline: string;
  body: string;
  cta: string;
}

export interface AdAnalysis {
  score: number;
  strengths: string[];
  improvements: string[];
}

export interface UploadedAsset {
  id: string;
  base64: string;
  mimeType: string;
  previewUrl: string;
}

export interface GeneratedImage {
  id: string;
  imageUrl: string;
  base64Data: string; // Keep raw data for re-editing
  mimeType: string;
  timestamp: number;
  prompt?: string;
}