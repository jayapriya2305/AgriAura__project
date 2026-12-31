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

const CATEGORIES = [
  { name: 'Vegetables', subtitle: 'Tomato, Chili, Brinjal', image: '/assets/vegetables.png' },
  { name: 'Herbs', subtitle: 'Mint, Basil, Coriander', image: '/assets/herbs.png' },
  { name: 'Flowers', subtitle: 'Rose, Jasmine', image: '/assets/flowers.png' },
  { name: 'Fruits', subtitle: 'Strawberry, Lemon, Guava', image: '/assets/fruits.png' },
  { name: 'Leafy Greens', subtitle: 'Spinach, Lettuce', image: '/assets/leafy_greens.png' },
];

export function WhatToGrowPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useToast();
  const { state, updateState } = useGardenPlanner();

  const [selected, setSelected] = useState<string[]>(state.categories);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const toggleCategory = (name: string) => {
    setSelected((prev) => (prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]));
    if (error) setError('');
  };

  const handleSave = async () => {
    setError('');
    const userId = Number(user?.id);
    if (!Number.isFinite(userId) || userId <= 0) {
      setError('Authenticated user ID is missing. Please sign in again.');
      return;
    }
    if (selected.length === 0) {
      setError('Please select at least one plant category.');
      return;
    }

    setSaving(true);
    try {
      const response = await gardenService.saveGrowPreferences({
        user_id: userId,
        plan_space: state.spaceType,
        container_types: state.containerTypes.join(','),
        plant_categories: selected.join(','),
      });

      if (response.status === 'success') {
        updateState({ categories: selected });
        notify({
          title: 'Growing preferences saved',
          description: `Saved to user_grow_preferences (${selected.join(', ')}).`,
          variant: 'success',
        });
        navigate('/garden/planner/recommendations');
        return;
      }

      setError(response.message || 'Could not save growing preferences.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save growing preferences.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PlannerStepper currentStep={4} spaceType={state.spaceType} />

      <PageHeader
        title="What would you like to grow?"
        description="Choose plant categories. Includes Leafy Greens to match all live MySQL plants rows."
        backTo="/garden/planner/containers"
        backLabel="Back to Containers"
        actions={<Badge variant="info">Step 4 of 5</Badge>}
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CATEGORIES.map((category) => {
          const isSelected = selected.includes(category.name);
          return (
            <button
              key={category.name}
              type="button"
              aria-pressed={isSelected}
              onClick={() => toggleCategory(category.name)}
              className={cn(
                'text-left rounded-2xl border-2 overflow-hidden bg-white transition-colors cursor-pointer',
                isSelected
                  ? 'border-aura-primary bg-aura-mint-100/50'
                  : 'border-aura-border hover:border-aura-border-strong'
              )}
            >
              <div className="relative h-40 w-full bg-aura-mint-100 overflow-hidden">
                <img src={category.image} alt={category.name} className="h-full w-full object-cover" />
                {isSelected && (
                  <span className="absolute end-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-aura-primary text-white shadow">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}
              </div>
              <CardContent className="p-4">
                <p className="font-bold text-aura-ink">{category.name}</p>
                <p className="text-xs text-aura-muted mt-0.5">{category.subtitle}</p>
              </CardContent>
            </button>
          );
        })}
      </div>

      <Card variant="mint">
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm font-medium text-aura-heading">
            {selected.length} categor{selected.length === 1 ? 'y' : 'ies'} selected
          </p>
          <Button
            size="lg"
            loading={saving}
            onClick={() => void handleSave()}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            {saving ? 'Saving...' : 'See Suitable Plants'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
