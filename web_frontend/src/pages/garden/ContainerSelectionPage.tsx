import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Check } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { PlannerStepper } from '../../components/PlannerStepper';
import { Badge, Button, Card, CardContent } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { gardenService, getApiErrorMessage } from '../../services';
import { useGardenPlanner } from '../../store/GardenPlannerContext';
import { cn } from '../../utils/cn';

const CONTAINERS = [
  { id: 1, name: '5-Tier Vertical Tower', type: 'Vertical', areaLabel: '2 sq ft used', benefit: 'Excellent Drainage', image: '/assets/vertical_tower.png', isTopMatch: true },
  { id: 2, name: 'Breathable Fabric Bed', type: 'Fabric', areaLabel: '4 sq ft used', benefit: 'Air Pruning', image: '/assets/breathable_fabric_bed.png', isTopMatch: false },
  { id: 3, name: 'Clay Pot Trio', type: 'Clay', areaLabel: '3 sq ft used', benefit: 'Temp Control', image: '/assets/clay_pot_trio.png', isTopMatch: false },
  { id: 4, name: 'Cedar Raised Bed', type: 'Wood', areaLabel: '6 sq ft used', benefit: 'Pest Resistant', image: '/assets/cedar_raised_bed.png', isTopMatch: false },
  { id: 5, name: 'Rail Hanging Pot', type: 'Vertical', areaLabel: '1 sq ft used', benefit: 'Space Saver', image: '/assets/rail_handling_pot.png', isTopMatch: true },
  { id: 6, name: 'Mod Metal Box', type: 'Metal', areaLabel: '3 sq ft used', benefit: 'Heat Retaining', image: '/assets/mod_metal_box.png', isTopMatch: false },
];

const FILTERS = ['All', 'Fabric', 'Clay', 'Vertical', 'Wood', 'Metal'];

export function ContainerSelectionPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useToast();
  const { state, updateState } = useGardenPlanner();

  const [filter, setFilter] = useState('All');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const visible = filter === 'All' ? CONTAINERS : CONTAINERS.filter((c) => c.type === filter);

  const toggleId = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    if (error) setError('');
  };

  const handleSave = async () => {
    setError('');
    const userId = Number(user?.id);
    if (!Number.isFinite(userId) || userId <= 0) {
      setError('Authenticated user ID is missing. Please sign in again.');
      return;
    }

    const types = Array.from(
      new Set(
        selectedIds
          .map((id) => CONTAINERS.find((c) => c.id === id)?.type)
          .filter((t): t is string => Boolean(t))
      )
    );

    if (types.length === 0) {
      setError('Please select at least one container.');
      return;
    }

    setSaving(true);
    try {
      const response = await gardenService.saveContainers({
        user_id: userId,
        plan_space: state.spaceType,
        area: state.area || 96,
        container_types: types.join(','),
      });

      if (response.status === 'success') {
        updateState({ containerTypes: types });
        notify({
          title: 'Containers saved',
          description: `Saved ${types.join(', ')} to user_containers.`,
          variant: 'success',
        });
        navigate('/garden/planner/categories');
        return;
      }

      setError(response.message || 'Could not save container selection.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save containers.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PlannerStepper currentStep={3} spaceType={state.spaceType} />

      <PageHeader
        title={`Containers for your ${state.area} sq ${state.unit} ${state.spaceType}`}
        description="Filter and select containers. Saved via save_containers.php using your authenticated user ID."
        backTo={`/garden/planner/dimensions/${encodeURIComponent(state.spaceType)}`}
        backLabel="Back to Dimensions"
        actions={<Badge variant="info">Step 3 of 5</Badge>}
      />

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-[#f2b8b5] bg-aura-danger-bg px-4 py-3 text-sm text-aura-danger"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter containers by type">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-medium border transition-colors cursor-pointer',
              filter === f
                ? 'bg-aura-primary border-aura-primary text-white'
                : 'bg-white border-aura-border text-aura-heading hover:bg-aura-mint-100'
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visible.map((container) => {
          const isSelected = selectedIds.includes(container.id);
          return (
            <button
              key={container.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => toggleId(container.id)}
              className={cn(
                'text-left rounded-2xl border-2 overflow-hidden bg-white transition-colors cursor-pointer',
                isSelected
                  ? 'border-aura-primary bg-aura-mint-100/50'
                  : 'border-aura-border hover:border-aura-border-strong'
              )}
            >
              <div className="relative h-40 w-full bg-aura-mint-100 overflow-hidden">
                <img src={container.image} alt={container.name} className="h-full w-full object-cover" />
                {container.isTopMatch && (
                  <Badge variant="success" className="absolute start-3 top-3">
                    TOP MATCH
                  </Badge>
                )}
                {isSelected && (
                  <span className="absolute end-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-aura-primary text-white shadow">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}
              </div>
              <CardContent className="p-4 space-y-1">
                <p className="font-bold text-aura-ink">{container.name}</p>
                <p className="text-xs text-aura-muted">
                  {container.type} · {container.benefit} · {container.areaLabel}
                </p>
              </CardContent>
            </button>
          );
        })}
      </div>

      <Card variant="mint">
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm font-medium text-aura-heading">
            {selectedIds.length} container{selectedIds.length === 1 ? '' : 's'} selected
          </p>
          <Button
            size="lg"
            loading={saving}
            onClick={() => void handleSave()}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            {saving ? 'Saving...' : 'Save & Choose What to Grow'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
