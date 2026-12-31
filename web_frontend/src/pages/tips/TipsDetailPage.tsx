import { Link, useParams } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Button, Card, CardContent, CardHeader, CardTitle, EmptyState } from '../../components/ui';
import { tipGuides } from './tipsData';

export function TipsDetailPage() {
  const { topic = '' } = useParams<{ topic: string }>();
  const guide = tipGuides.find((item) => item.slug === topic);

  if (!guide) {
    return (
      <EmptyState
        icon={<BookOpen className="h-6 w-6" aria-hidden="true" />}
        title="Guide not found"
        description="The selected gardening guide does not exist."
        action={
          <Link to="/tips">
            <Button>Back to Tips Hub</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title={guide.title}
        description={guide.headerText}
        backTo="/tips"
        backLabel="Back to Tips & Hub"
      />

      <Card className="overflow-hidden">
        <img
          src={guide.image}
          alt={guide.title}
          className="h-56 w-full object-cover border-b border-aura-border"
        />
        <CardContent className="p-6 space-y-4">
          {guide.steps.map((step) => (
            <Card key={step.heading} variant="mint">
              <CardHeader className="pb-2">
                <CardTitle className="text-base text-aura-heading">{step.heading}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-aura-ink leading-relaxed">{step.body}</p>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
