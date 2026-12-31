import type { SuccessEnvelope } from './api';

/**
 * Query parameters actually consumed by get_recommended_crops.php.
 * Note: Android also sends `district`, which the current PHP script ignores.
 */
export interface GetRecommendedCropsParams {
  ph: number;
  texture: string;
}

export interface RecommendedCropSummary {
  crop_name: string;
  image_name: string;
}

export type RecommendedCropsResponse = SuccessEnvelope<RecommendedCropSummary[]>;

/**
 * Row shape returned by `SELECT * FROM crops WHERE crop_name = ?` in get_crop_details.php.
 * Field names match Android's CropData.kt plus index signature for any extra DB columns.
 */
export interface CropDetailRecord {
  id?: number | string;
  crop_name: string;
  soil_type?: string;
  season?: string;
  water_sunlight?: string;
  fertilizer?: string;
  image_name?: string;
  [column: string]: unknown;
}

export type CropDetailResponse = SuccessEnvelope<CropDetailRecord>;
