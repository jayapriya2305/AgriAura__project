import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui';
import { tipGuides } from './tipsData';

export function TipsHubPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Tips & Learning Hub"
        description="Practical gardening guides sourced directly from the AgriAura Android TipsScreen."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tipGuides.map((guide) => (
          <Link
            key={guide.slug}
            to={`/tips/${guide.slug}`}
            className="group focus-visible:rounded-2xl"
          >
            <Card interactive className="h-full overflow-hidden flex flex-col sm:flex-row">
              <div className="h-44 sm:h-auto sm:w-44 shrink-0 bg-aura-mint-100 border-b sm:border-b-0 sm:border-e border-aura-border overflow-hidden">
                <img
                  src={guide.image}
                  alt={guide.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between">
                <CardHeader className="pb-2">
                  <CardTitle>{guide.title}</CardTitle>
                  <CardDescription>{guide.subtitle}</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-aura-deep">
                    Read guide
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </CardContent>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
