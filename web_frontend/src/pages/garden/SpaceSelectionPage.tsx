import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Info, Sun } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { PlannerStepper } from '../../components/PlannerStepper';
import { Badge, Button, Card, CardContent } from '../../components/ui';
import { useGardenPlanner } from '../../store/GardenPlannerContext';
import { cn } from '../../utils/cn';

const GARDEN_SPACES = [
  { name: 'Terrace', sunlight: 'FULL SUN', image: '/assets/terrace.png' },
  { name: 'Balcony', sunlight: 'PARTIAL SUN', image: '/assets/balcony.png' },
  { name: 'Window Sill', sunlight: 'BRIGHT INDIRECT', image: '/assets/window_sill.png' },
  { name: 'Indoors', sunlight: 'LOW LIGHT', image: '/assets/indoors.png' },
  { name: 'Rooftop', sunlight: 'DIRECT SUN', image: '/assets/rooftop.png' },
];

export function SpaceSelectionPage() {
  const navigate = useNavigate();
  const { state, updateState } = useGardenPlanner();

  const handleContinue = () => {
    navigate(`/garden/planner/dimensions/${encodeURIComponent(state.spaceType)}`);
  };

  return (
    <div className="space-y-6">
      <PlannerStepper currentStep={1} spaceType={state.spaceType} />

      <PageHeader
        title="Where do you want to grow plants?"
        description="Select the space closest to yours to continue planning dimensions."
        backTo="/garden/planner"
        backLabel="Back to Intro"
        actions={<Badge variant="info">Step 1 of 5</Badge>}
      />

      <Card variant="info">
        <CardContent className="p-4 flex items-start gap-2.5 text-xs sm:text-sm">
          <Info className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            The selected space is passed to the next step (<code className="font-mono text-xs">save_plan_space.php</code>).
            The legacy <code className="font-mono text-xs">save_garden_space.php</code> endpoint is
            not called because the live <code className="font-mono text-xs">user_garden</code> table
            does not contain <code className="font-mono text-xs">space_name</code> or{' '}
            <code className="font-mono text-xs">sunlight</code> columns.
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" role="radiogroup" aria-label="Garden spaces">
        {GARDEN_SPACES.map((space) => {
          const isSelected = state.spaceType === space.name;
          return (
            <button
              key={space.name}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => updateState({ spaceType: space.name, sunlight: space.sunlight })}
              className={cn(
                'text-left rounded-2xl border-2 overflow-hidden bg-white transition-colors cursor-pointer',
                isSelected
                  ? 'border-aura-primary bg-aura-mint-100/60'
                  : 'border-aura-border hover:border-aura-border-strong'
              )}
            >
              <div className="relative h-40 w-full bg-aura-mint-100 overflow-hidden">
                <img
                  src={space.image}
                  alt={space.name}
                  className="h-full w-full object-cover"
                />
                {isSelected && (
                  <span className="absolute end-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-aura-primary text-white shadow">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-aura-heading">{space.name}</p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-aura-muted">
                    <Sun className="h-3.5 w-3.5 text-aura-tip-accent" aria-hidden="true" />
                    <span>{space.sunlight}</span>
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex justify-end">
        <Button size="lg" onClick={handleContinue} rightIcon={<ArrowRight className="h-4 w-4" />}>
          Continue with {state.spaceType}
        </Button>
      </div>
    </div>
  );
}
