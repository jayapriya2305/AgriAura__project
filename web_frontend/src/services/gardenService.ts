import { apiClient } from './apiClient';
import type {
  SaveContainersRequest,
  SaveContainersResponse,
  SaveGardenSpaceRequest,
  SaveGardenSpaceResponse,
  SaveGrowPreferencesRequest,
  SaveGrowPreferencesResponse,
  SavePlanSpaceRequest,
  SavePlanSpaceResponse,
} from '../types/garden';

/**
 * Garden setup endpoints backed strictly by existing PHP files in agriaura_api/.
 * Note: Verify the live MySQL schema for `user_garden` before relying on save_garden_space.php
 * alongside add_plant.php.
 */
export const gardenService = {
  async saveGardenSpace(payload: SaveGardenSpaceRequest): Promise<SaveGardenSpaceResponse> {
    const { data } = await apiClient.post<SaveGardenSpaceResponse>(
      '/save_garden_space.php',
      payload
    );
    return data;
  },

  async savePlanSpace(payload: SavePlanSpaceRequest): Promise<SavePlanSpaceResponse> {
    const { data } = await apiClient.post<SavePlanSpaceResponse>('/save_plan_space.php', payload);
    return data;
  },

  async saveContainers(payload: SaveContainersRequest): Promise<SaveContainersResponse> {
    const { data } = await apiClient.post<SaveContainersResponse>('/save_containers.php', payload);
    return data;
  },

  async saveGrowPreferences(
    payload: SaveGrowPreferencesRequest
  ): Promise<SaveGrowPreferencesResponse> {
    const { data } = await apiClient.post<SaveGrowPreferencesResponse>(
      '/save_grow_preferences.php',
      payload
    );
    return data;
  },
};
