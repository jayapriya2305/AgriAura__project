import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { PlantRecord } from '../types/plant';

export interface GardenPlannerState {
  spaceType: string;
  sunlight: string;
  length: number;
  width: number;
  unit: 'ft' | 'm';
  area: number;
  containerTypes: string[];
  categories: string[];
  selectedPlant: PlantRecord | null;
}

const defaultState: GardenPlannerState = {
  spaceType: 'Terrace',
  sunlight: 'FULL SUN',
  length: 12,
  width: 8,
  unit: 'ft',
  area: 96,
  containerTypes: [],
  categories: [],
  selectedPlant: null,
};

interface GardenPlannerContextValue {
  state: GardenPlannerState;
  updateState: (patch: Partial<GardenPlannerState>) => void;
  resetPlanner: () => void;
}

const GardenPlannerContext = createContext<GardenPlannerContextValue | null>(null);

export function GardenPlannerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GardenPlannerState>(defaultState);

  const updateState = useCallback((patch: Partial<GardenPlannerState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetPlanner = useCallback(() => {
    setState(defaultState);
  }, []);

  const value = useMemo(
    () => ({ state, updateState, resetPlanner }),
    [state, updateState, resetPlanner]
  );

  return (
    <GardenPlannerContext.Provider value={value}>
      {children}
    </GardenPlannerContext.Provider>
  );
}

export function useGardenPlanner() {
  const ctx = useContext(GardenPlannerContext);
  if (!ctx) {
    throw new Error('useGardenPlanner must be used within a GardenPlannerProvider');
  }
  return ctx;
}
