import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, ImagePlus, Ruler } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { PlannerStepper } from '../../components/PlannerStepper';
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { gardenService, getApiErrorMessage } from '../../services';
import { useGardenPlanner } from '../../store/GardenPlannerContext';

export function PlanSpacePage() {
  const { spaceType: routeSpace } = useParams<{ spaceType: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useToast();
  const { state, updateState } = useGardenPlanner();

  const spaceType = routeSpace ? decodeURIComponent(routeSpace) : state.spaceType;

  const [lengthText, setLengthText] = useState(String(state.length));
  const [widthText, setWidthText] = useState(String(state.width));
  const [heightText, setHeightText] = useState('0');
  const [unit, setUnit] = useState<'ft' | 'm'>(state.unit);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const lengthVal = Number(lengthText);
  const widthVal = Number(widthText);
  const area =
    Number.isFinite(lengthVal) && Number.isFinite(widthVal) && lengthVal > 0 && widthVal > 0
      ? Number((lengthVal * widthVal).toFixed(2))
      : 0;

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
    if (!Number.isFinite(lengthVal) || lengthVal <= 0 || !Number.isFinite(widthVal) || widthVal <= 0) {
      setError('Please enter valid positive numbers for length and width.');
      return;
    }

    const heightVal = Number(heightText);
    const safeHeight = Number.isFinite(heightVal) && heightVal >= 0 ? heightVal : 0;

    setSaving(true);
    try {
      const response = await gardenService.savePlanSpace({
        user_id: userId,
        space_type: spaceType,
        length: lengthVal,
        width: widthVal,
        height: safeHeight,
        unit,
      });

      if (response.status === 'success') {
        updateState({ spaceType, length: lengthVal, width: widthVal, unit, area });
        notify({
          title: 'Space dimensions saved',
          description: `${spaceType} (${area} sq ${unit}) recorded in garden_space_details.`,
          variant: 'success',
        });
        navigate('/garden/planner/containers');
        return;
      }

      setError(response.message || 'Could not save space dimensions.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save garden space dimensions.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PlannerStepper currentStep={2} spaceType={spaceType} />

      <PageHeader
        title={`Plan your ${spaceType}`}
        description="Input measurements to calculate planting area and save to garden_space_details via save_plan_space.php."
        backTo="/garden/planner/space"
        backLabel="Back to Spaces"
        actions={<Badge variant="info">Step 2 of 5</Badge>}
      />

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-aura-mint-100 text-aura-deep">
                <Ruler className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <CardTitle>Define Dimensions</CardTitle>
                <CardDescription>Unified planner replacing the 4 duplicate Android space screens</CardDescription>
              </div>
            </div>

            <div className="inline-flex rounded-xl border border-aura-border bg-aura-canvas p-1" role="group" aria-label="Unit">
              {(['ft', 'm'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnit(u)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase cursor-pointer ${
                    unit === u ? 'bg-aura-primary text-white' : 'text-aura-muted hover:text-aura-heading'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {error && (
            <div
              role="alert"
              className="mb-4 flex items-center gap-2 rounded-xl border border-[#f2b8b5] bg-aura-danger-bg px-4 py-3 text-sm text-aura-danger"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label={`Length (${unit})`}
                type="number"
                step="any"
                min="0.1"
                value={lengthText}
                onChange={(e) => setLengthText(e.target.value)}
                required
              />
              <Input
                label={`Width (${unit})`}
                type="number"
                step="any"
                min="0.1"
                value={widthText}
                onChange={(e) => setWidthText(e.target.value)}
                required
              />
              <Input
                label={`Height (${unit}, optional)`}
                type="number"
                step="any"
                min="0"
                value={heightText}
                onChange={(e) => setHeightText(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-aura-border bg-aura-mint-100 px-5 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-aura-deep">
                  Total Calculated Area
                </p>
                <p className="text-xs text-aura-muted">Based on length × width</p>
              </div>
              <p className="text-2xl font-bold text-aura-heading">
                {area} <span className="text-sm font-medium">sq {unit}</span>
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-aura-heading">
                Optional Space Photo (local preview only — no backend upload endpoint)
              </p>
              <label className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-aura-border-strong bg-aura-canvas p-5 text-center cursor-pointer hover:border-aura-primary transition-colors">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Space preview"
                    className="max-h-48 w-auto rounded-xl object-cover"
                  />
                ) : (
                  <>
                    <ImagePlus className="h-7 w-7 text-aura-deep mb-2" aria-hidden="true" />
                    <span className="text-sm font-medium text-aura-heading">Choose photo</span>
                    <span className="text-xs text-aura-muted">Preview stays in your browser</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="visually-hidden"
                  onChange={(e) => handlePhotoChange(e.target.files?.[0])}
                />
              </label>
            </div>

            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={saving}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              {saving ? 'Saving dimensions...' : 'Save & Choose Containers'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
