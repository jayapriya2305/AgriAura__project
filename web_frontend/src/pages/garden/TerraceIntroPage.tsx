import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Button, Card, CardContent } from '../../components/ui';

const steps = [
  'Choose your growing space (Terrace, Balcony, Window Sill, Indoors, Rooftop)',
  'Enter length and width to calculate planting area and save to database',
  'Select container types suited to your space',
  'Pick plant categories and view matching plants from MySQL',
  'Add selected plants to your garden record',
];

export function TerraceIntroPage() {
  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Terrace Gardening"
        description="Plan your home garden step by step using the existing AgriAura planning workflow."
      />

      <Card className="overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 bg-[#FBEFCC] flex items-center justify-center p-6 border-b md:border-b-0 md:border-e border-aura-border">
            <img
              src="/assets/terrace_intro.png"
              alt="Terrace gardening illustration"
              className="max-h-64 w-auto object-contain"
            />
          </div>

          <CardContent className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-aura-heading">
                Welcome to Terrace Gardening
              </h3>
              <p className="text-sm text-aura-muted leading-relaxed">
                Manage your growing space, calculate usable planting area, choose containers, and
                save your garden preferences directly to MySQL.
              </p>

              <ul className="space-y-2 pt-2">
                {steps.map((step) => (
                  <li key={step} className="flex items-start gap-2.5 text-sm text-aura-ink">
                    <CheckCircle2
                      className="h-4 w-4 text-aura-primary mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <Link to="/garden/planner/space">
                <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Get Started
                </Button>
              </Link>
            </div>
          </CardContent>
        </div>
      </Card>
    </div>
  );
}
