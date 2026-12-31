import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/ui';

export function PasswordUpdatedPage() {
  return (
    <div className="space-y-5 text-center py-2">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-aura-forest text-white">
        <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-aura-heading">Password Updated</h2>
        <p className="text-sm text-aura-muted">
          Your password has been updated successfully. You can now sign in with your new password.
        </p>
      </div>
      <Link to="/login" className="block">
        <Button variant="forest" fullWidth size="lg">
          Back to Login
        </Button>
      </Link>
    </div>
  );
}
