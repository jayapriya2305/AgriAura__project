import type { StatusEnvelope } from './api';

export interface SaveGardenSpaceRequest {
  user_id: number;
  space_name: string;
  sunlight: string;
}

export type SaveGardenSpaceResponse = StatusEnvelope<'success' | 'error'>;

export interface SavePlanSpaceRequest {
  user_id: number;
  space_type: string;
  length: number;
  width: number;
  height?: number;
  unit?: string;
}

export type SavePlanSpaceResponse = StatusEnvelope<'success' | 'error'>;

export interface SaveContainersRequest {
  user_id: number;
  plan_space: string;
  area: number;
  container_types: string;
}

export type SaveContainersResponse = StatusEnvelope<'success' | 'error'>;

export interface SaveGrowPreferencesRequest {
  user_id: number;
  plan_space: string;
  container_types: string;
  plant_categories: string;
}

export type SaveGrowPreferencesResponse = StatusEnvelope<'success' | 'error'>;
