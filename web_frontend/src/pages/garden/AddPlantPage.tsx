import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ImagePlus, Plus, Sprout } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Badge, Button, Card, CardContent, EmptyState, Input } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { getApiErrorMessage, plantService } from '../../services';
import { useGardenPlanner } from '../../store/GardenPlannerContext';
import { getPlantAssetUrl } from '../../utils/assetMap';

function formatTodayDdMmYyyy(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function AddPlantPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useToast();
  const { state } = useGardenPlanner();

  const plant = state.selectedPlant;

  const [plantingDate, setPlantingDate] = useState(formatTodayDdMmYyyy());
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!plant) {
    return (
      <EmptyState
        icon={<Sprout className="h-6 w-6" aria-hidden="true" />}
        title="No plant selected"
        description="Choose a plant from Plant Recommendations before adding it to your garden."
        action={
          <Link to="/garden/planner/recommendations">
            <Button>Browse Plant Recommendations</Button>
          </Link>
        }
      />
    );
  }

  const handlePhotoChange = (file?: File) => {
    if (!file) return;
    const nextUrl = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return nextUrl;
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const userId = Number(user?.id);
    if (!Number.isFinite(userId) || userId <= 0) {
      setError('Authenticated user ID is missing. Please sign in again.');
      return;
    }
    if (!plantingDate.trim()) {
      setError('Please enter a planting date (dd/MM/yyyy).');
      return;
    }

    setSaving(true);
    try {
      const response = await plantService.addPlant({
        user_id: userId,
        plant_id: plant.id,
        plant_name: plant.name,
        category: plant.category,
        area: state.spaceType || plant.space,
        container: plant.container_type,
        planting_date: plantingDate.trim(),
        light_requirement: plant.light_requirement,
        care_level: plant.care_level,
      });

      if (response.success) {
        notify({
          title: `${plant.name} added to user_garden`,
          description: 'Saved directly to MySQL via add_plant.php.',
          variant: 'success',
        });
        navigate('/my-garden');
        return;
      }

      setError(response.message || 'Could not save plant to database.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to add plant.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title={`Add ${plant.name}`}
        description="Submits verified columns directly to user_garden via add_plant.php."
        backTo="/garden/planner/recommendations"
        backLabel="Back to Recommendations"
      />

      <Card className="overflow-hidden">
        <div className="h-44 w-full bg-aura-mint-100 border-b border-aura-border">
          <img
            src={previewUrl || getPlantAssetUrl(plant.name)}
            alt={plant.name}
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.src = '/assets/crops.png';
            }}
          />
        </div>

        <CardContent className="p-6 space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-[#f2b8b5] bg-aura-danger-bg px-4 py-3 text-sm text-aura-danger"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Badge variant="success">{plant.category}</Badge>
            <Badge variant="info">{state.spaceType || plant.space}</Badge>
            <Badge variant="neutral">{plant.container_type}</Badge>
            <Badge variant={plant.care_level === 'Easy' ? 'success' : 'warning'}>
              {plant.care_level}
            </Badge>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Plant Name" value={plant.name} readOnly disabled />
              <Input label="Light Requirement" value={plant.light_requirement} readOnly disabled />
              <Input label="Container Type" value={plant.container_type} readOnly disabled />
              <Input
                label="Planting Date (dd/MM/yyyy)"
                value={plantingDate}
                onChange={(e) => setPlantingDate(e.target.value)}
                required
              />
            </div>

            <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-aura-border-strong bg-aura-canvas px-4 py-3 text-sm font-medium text-aura-heading hover:border-aura-primary cursor-pointer">
              <ImagePlus className="h-4 w-4 text-aura-deep" aria-hidden="true" />
              <span>Optional local photo preview (no upload API exists)</span>
              <input
                type="file"
                accept="image/*"
                className="visually-hidden"
                onChange={(e) => handlePhotoChange(e.target.files?.[0])}
              />
            </label>

            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={saving}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              {saving ? 'Saving to MySQL...' : 'Add to My Garden'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
