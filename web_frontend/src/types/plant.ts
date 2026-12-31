import type { SuccessEnvelope } from './api';

export interface PlantRecommendationRequest {
  plan_space: string;
  plant_category: string;
  container_type: string;
}

/**
 * Verified row shape returned by `SELECT * FROM plants` in plant_recommendations.php.
 */
export interface PlantRecord {
  id: number;
  name: string;
  category: string;
  space: string;
  container_type: string;
  light_requirement: string;
  care_level: string;
}

export interface PlantRecommendationResponse {
  status: 'success';
  plants: PlantRecord[];
}

export interface AddPlantRequest {
  user_id: number;
  plant_id: number;
  plant_name: string;
  category: string;
  area: string;
  container: string;
  planting_date: string;
  light_requirement: string;
  care_level: string;
}

export type AddPlantResponse = SuccessEnvelope;

export interface MyGardenItem {
  id: number;
  plant_id: number;
  plant_name: string;
  category: string;
  area: string;
  container: string;
  planting_date: string;
  light_requirement: string;
  care_level: string;
}

export interface MyGardenResponse extends SuccessEnvelope {
  plants: MyGardenItem[];
}

export interface DeletePlantRequest {
  user_id: number;
  plant_id: number;
}

export type DeletePlantResponse = SuccessEnvelope;
