import { apiClient } from './apiClient';
import type {
  CropDetailResponse,
  GetRecommendedCropsParams,
  RecommendedCropsResponse,
} from '../types/crop';

/**
 * Crop & soil endpoints backed strictly by existing PHP files in agriaura_api/.
 * Matches `soil_type LIKE ?` and `ph BETWEEN ph_min AND ph_max`.
 */
export const cropService = {
  async getRecommendedCrops(params: GetRecommendedCropsParams): Promise<RecommendedCropsResponse> {
    const { data } = await apiClient.get<RecommendedCropsResponse>('/get_recommended_crops.php', {
      params: {
        ph: params.ph,
        texture: params.texture,
      },
    });
    return data;
  },

  async getCropDetails(cropName: string): Promise<CropDetailResponse> {
    const { data } = await apiClient.get<CropDetailResponse>('/get_crop_details.php', {
      params: {
        crop_name: cropName,
      },
    });
    return data;
  },
};
