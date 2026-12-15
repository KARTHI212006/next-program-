export type CurrencyCode = 'INR';

export type PriceNormalizationSource =
  | 'free'
  | 'usd-to-inr-83'
  | 'inr-rupees'
  | 'inr-paise-already';

export interface PriceINR {
  currency: CurrencyCode;
  /** Current selling price in INR paise (integer, e.g. ₹2,999 = 299900; Free = 0) */
  amountPaise: number;
  /** Original list price in INR paise before discount */
  originalAmountPaise: number;
  /** Integer percentage discount (0-100) */
  discountPercent: number;
  /** True when amountPaise === 0 */
  isFree: boolean;
  /** Provenance of normalization from source gameData.js */
  normalizationSource: PriceNormalizationSource;
}

export interface SystemRequirements {
  os: string | null;
  cpu: string | null;
  ram: string | null;
  gpu: string | null;
  storage: string | null;
}

export type MediaFlagReason =
  | 'placeholder-picsum'
  | 'placeholder-rickroll'
  | 'image-in-videos'
  | 'missing-image'
  | 'missing-background'
  | 'empty-screenshots'
  | 'invalid-url';

export interface MediaFlag {
  field: 'image' | 'background' | 'screenshots' | 'videos';
  reason: MediaFlagReason;
  url?: string;
  detail: string;
}

export interface MediaAssets {
  /** Primary cover/header image URL, or null when missing/placeholder */
  coverImage: string | null;
  /** Hero/background image URL, or null when missing/placeholder */
  backgroundImage: string | null;
  /** Validated screenshot URLs */
  screenshots: string[];
  /** Validated video URLs (non-video .jpg thumbnails are stripped and flagged) */
  videos: string[];
  /** Thumbnail URLs salvaged from source videos[] (e.g. Steam movie_*.jpg) */
  videoThumbnails: string[];
  /** All media anomalies detected during normalization */
  flags: MediaFlag[];
  /** True if any placeholder or missing primary asset was flagged */
  hasPlaceholderOrMissing: boolean;
}

export interface GameReview {
  id: number;
  author: string;
  rating: number;
  text: string;
  date: string;
}

export interface Game {
  id: number;
  slug: string;
  title: string;
  price: PriceINR;
  media: MediaAssets;
  description: string;
  longDescription: string;
  rating: number;
  ratingCount: number;
  genre: string[];
  developer: string | null;
  publisher: string | null;
  /** ISO 8601 date YYYY-MM-DD, or null when missing or partial (e.g. "2026", "March 2026") */
  releaseDate: string | null;
  /** Original non-ISO release date string when releaseDate is null, otherwise null */
  releaseDateRaw: string | null;
  /** Structured minimum requirements, or null when unavailable (e.g. source {}) */
  minRequirements: SystemRequirements | null;
  tags: string[];
  reviews: GameReview[];
}
