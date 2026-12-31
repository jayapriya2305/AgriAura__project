import { apiClient } from './apiClient';
import type {
  AddPlantRequest,
  AddPlantResponse,
  DeletePlantRequest,
  DeletePlantResponse,
  MyGardenResponse,
  PlantRecommendationRequest,
  PlantRecommendationResponse,
} from '../types/plant';

/**
 * Plant & My Garden endpoints backed by existing PHP files in agriaura_api/.
 */
export const plantService = {
  async getRecommendations(
    payload: PlantRecommendationRequest
  ): Promise<PlantRecommendationResponse> {
    const { data } = await apiClient.post<PlantRecommendationResponse>(
      '/plant_recommendations.php',
      payload
    );
    return data;
  },

  async addPlant(payload: AddPlantRequest): Promise<AddPlantResponse> {
    const { data } = await apiClient.post<AddPlantResponse>('/add_plant.php', payload);
    return data;
  },

  async getMyGarden(userId: number): Promise<MyGardenResponse> {
    const { data } = await apiClient.get<MyGardenResponse>('/get_my_garden.php', {
      params: { user_id: userId },
    });
    return data;
  },

  async deletePlant(payload: DeletePlantRequest): Promise<DeletePlantResponse> {
    const { data } = await apiClient.post<DeletePlantResponse>('/delete_plant.php', payload);
    return data;
  },
};
