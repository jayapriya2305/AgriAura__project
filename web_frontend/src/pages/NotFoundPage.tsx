import { Link } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import { Button, EmptyState } from '../components/ui';

export function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <EmptyState
        icon={<Sprout className="h-6 w-6" aria-hidden="true" />}
        title="Page not found"
        description="The requested route does not exist in the AgriAura web application."
        action={
          <Link to="/dashboard">
            <Button>Go to Dashboard</Button>
          </Link>
        }
      />
    </div>
  );
}
