import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Droplets, Plus, RefreshCw, Sprout, Sun, Trash2 } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardSkeleton,
  ConfirmDialog,
  EmptyState,
} from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { getApiErrorMessage, plantService } from '../../services';
import type { MyGardenItem } from '../../types';
import { getPlantAssetUrl } from '../../utils/assetMap';
import { getWateringStatus } from '../../utils/plantSchedule';

export function MyGardenPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const userId = Number(user?.id);

  const [plants, setPlants] = useState<MyGardenItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingDelete, setPendingDelete] = useState<MyGardenItem | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadGarden = useCallback(async () => {
    if (!Number.isFinite(userId) || userId <= 0) {
      setLoading(false);
      setError('Please sign in again to load your garden.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await plantService.getMyGarden(userId);
      if (response.success) {
        setPlants(Array.isArray(response.plants) ? response.plants : []);
      } else {
        setPlants([]);
        setError(response.message || 'Unable to load your garden.');
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch your saved plants.'));
      setPlants([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void loadGarden();
  }, [loadGarden]);

  const handleConfirmDelete = async (plant: MyGardenItem) => {
    setDeletingId(plant.id);
    try {
      const response = await plantService.deletePlant({ user_id: userId, plant_id: plant.id });
      if (response.success) {
        setPlants((prev) => prev.filter((item) => item.id !== plant.id));
        notify({
          title: `${plant.plant_name} removed`,
          description: 'Deleted from your MySQL garden.',
          variant: 'success',
        });
      } else {
        notify({
          title: 'Delete failed',
          description: response.message || 'Could not remove plant.',
          variant: 'error',
        });
      }
    } catch (err) {
      notify({
        title: 'Delete failed',
        description: getApiErrorMessage(err, 'Network error while deleting plant.'),
        variant: 'error',
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Garden"
        description={`Manage your saved AgriAura plants (${plants.length} total).`}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadGarden()}
              disabled={loading}
              leftIcon={<RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />}
            >
              Refresh
            </Button>
            <Link to="/garden/planner">
              <Button leftIcon={<Plus className="h-4 w-4" />}>Add Plant</Button>
            </Link>
          </div>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={<AlertCircle className="h-6 w-6 text-aura-danger" aria-hidden="true" />}
          title="Unable to load your garden"
          description={error}
          action={<Button onClick={() => void loadGarden()}>Retry</Button>}
        />
      ) : plants.length === 0 ? (
        <EmptyState
          icon={<Sprout className="h-6 w-6" aria-hidden="true" />}
          title="No plants yet"
          description="Use the Garden Planner to select your space, containers, and add plants into your garden."
          action={
            <Link to="/garden/planner">
              <Button size="lg" leftIcon={<Plus className="h-4 w-4" />}>
                Open Garden Planner
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {plants.map((plant) => {
            const watering = getWateringStatus(plant.planting_date);
            return (
              <Card key={plant.id} className="overflow-hidden flex flex-col">
                <div className="relative h-44 w-full bg-aura-mint-100 border-b border-aura-border">
                  <img
                    src={getPlantAssetUrl(plant.plant_name)}
                    alt={plant.plant_name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = '/assets/crops.png';
                    }}
                  />
                  <button
                    type="button"
                    aria-label={`Delete ${plant.plant_name}`}
                    disabled={deletingId === plant.id}
                    onClick={() => setPendingDelete(plant)}
                    className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-aura-danger shadow-sm hover:bg-aura-danger hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <CardContent className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-aura-heading text-base">{plant.plant_name}</h3>
                      <Badge variant={plant.care_level === 'Easy' ? 'success' : 'warning'}>
                        {plant.care_level}
                      </Badge>
                    </div>
                    <p className="text-xs text-aura-muted">
                      {plant.category} · {plant.area} · {plant.container}
                    </p>
                    <p className="text-xs text-aura-subtle flex items-center gap-1.5">
                      <Sun className="h-3.5 w-3.5 text-aura-tip-accent shrink-0" aria-hidden="true" />
                      <span>{plant.light_requirement} · Planted {plant.planting_date}</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-aura-border">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        watering.dueToday ? 'text-aura-info-ink' : 'text-aura-muted'
                      }`}
                    >
                      <Droplets className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{watering.label}</span>
                    </span>
                    <Badge variant="success">Healthy</Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            void handleConfirmDelete(pendingDelete);
          }
        }}
        title={`Remove ${pendingDelete?.plant_name ?? 'plant'}?`}
        description="This plant will be permanently deleted from your saved AgriAura garden."
        confirmLabel="Delete Plant"
        destructive
      />
    </div>
  );
}
