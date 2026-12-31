import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Plus, Sprout } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { PlannerStepper } from '../../components/PlannerStepper';
import { Badge, Button, Card, CardContent, CardSkeleton, EmptyState } from '../../components/ui';
import { getApiErrorMessage, plantService } from '../../services';
import { useGardenPlanner } from '../../store/GardenPlannerContext';
import type { PlantRecord } from '../../types';
import { getPlantAssetUrl } from '../../utils/assetMap';

export function PlantRecommendationsPage() {
  const navigate = useNavigate();
  const { state, updateState } = useGardenPlanner();

  const [plants, setPlants] = useState<PlantRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPlants = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const categories =
        state.categories.length > 0
          ? state.categories
          : ['Vegetables', 'Herbs', 'Flowers', 'Leafy Greens'];
      const containers =
        state.containerTypes.length > 0 ? state.containerTypes : [''];

      const requests: Array<Promise<{ plants: PlantRecord[] }>> = [];
      for (const cat of categories) {
        for (const cont of containers) {
          requests.push(
            plantService.getRecommendations({
              plan_space: state.spaceType,
              plant_category: cat,
              container_type: cont,
            })
          );
        }
      }

      const results = await Promise.all(requests);
      const unique = new Map<number, PlantRecord>();
      for (const res of results) {
        for (const plant of res.plants ?? []) {
          if (!unique.has(plant.id)) {
            unique.set(plant.id, plant);
          }
        }
      }
      setPlants(Array.from(unique.values()));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch plant recommendations.'));
      setPlants([]);
    } finally {
      setLoading(false);
    }
  }, [state.categories, state.containerTypes, state.spaceType]);

  useEffect(() => {
    void loadPlants();
  }, [loadPlants]);

  const handleAddPlant = (plant: PlantRecord) => {
    updateState({ selectedPlant: plant });
    navigate('/garden/add-plant');
  };

  return (
    <div className="space-y-6">
      <PlannerStepper currentStep={5} spaceType={state.spaceType} />

      <PageHeader
        title="Plant Recommendations"
        description={`Live matches from plant_recommendations.php for ${state.spaceType}${
          state.categories.length ? ` · ${state.categories.join(', ')}` : ''
        }.`}
        backTo="/garden/planner/categories"
        backLabel="Back to Categories"
        actions={<Badge variant="info">Step 5 of 5</Badge>}
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={<AlertCircle className="h-6 w-6 text-aura-danger" aria-hidden="true" />}
          title="Could not load plant recommendations"
          description={error}
          action={<Button onClick={() => void loadPlants()}>Retry</Button>}
        />
      ) : plants.length === 0 ? (
        <EmptyState
          icon={<Sprout className="h-6 w-6" aria-hidden="true" />}
          title="No matching plants in database"
          description="The MySQL plants table currently holds 4 entries (Vegetables/Terrace, Herbs/Balcony, Flowers/Terrace, Leafy Greens/Balcony). Adjust your space or category selection to view matches."
          action={
            <Link to="/garden/planner/space">
              <Button variant="outline">Change Space or Categories</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plants.map((plant) => (
            <Card key={plant.id} className="overflow-hidden flex flex-col">
              <div className="h-40 w-full bg-aura-mint-100 border-b border-aura-border overflow-hidden">
                <img
                  src={getPlantAssetUrl(plant.name)}
                  alt={plant.name}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = '/assets/crops.png';
                  }}
                />
              </div>
              <CardContent className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold text-aura-ink">{plant.name}</h3>
                    <Badge variant={plant.care_level === 'Easy' ? 'success' : 'warning'}>
                      {plant.care_level}
                    </Badge>
                  </div>
                  <p className="text-xs text-aura-muted">
                    {plant.category} · {plant.space} · {plant.container_type}
                  </p>
                  <p className="text-sm text-aura-heading font-medium">{plant.light_requirement}</p>
                </div>

                <Button
                  fullWidth
                  leftIcon={<Plus className="h-4 w-4" />}
                  onClick={() => handleAddPlant(plant)}
                >
                  Add to My Garden
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
