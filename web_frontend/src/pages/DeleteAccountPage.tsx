import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, AlertTriangle, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  Input,
} from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { authService, getApiErrorMessage } from '../services';

export function DeleteAccountPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { notify } = useToast();

  const [confirmation, setConfirmation] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const typedDelete = confirmation.trim().toUpperCase() === 'DELETE';

  const handleDelete = async () => {
    const userId = Number(user?.id);
    if (!Number.isFinite(userId) || userId <= 0) {
      setError('Invalid session. Please log in again.');
      return;
    }

    setDeleting(true);
    setError('');
    try {
      const response = await authService.deleteAccount({ user_id: userId });
      if (response.status === 'success') {
        logout();
        notify({
          title: 'Account deleted',
          description: 'Your AgriAura account and associated records were removed.',
          variant: 'success',
        });
        navigate('/login', { replace: true });
      } else {
        setError(response.message || 'Unable to delete account.');
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete account.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <PageHeader
        title="Delete Account"
        description="Permanently delete your AgriAura account and saved garden records."
        backTo="/profile"
        backLabel="Back to Profile"
      />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-aura-danger">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            <CardTitle className="text-aura-danger">
              Are you sure you want to delete your account?
            </CardTitle>
          </div>
          <CardDescription>
            This action is permanent and removes your profile, saved plants, garden setup, and
            calendar reminders from MySQL.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-[#f2b8b5] bg-aura-danger-bg px-4 py-3 text-sm text-aura-danger"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <Input
            label="Type DELETE to confirm"
            placeholder="DELETE"
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
          />

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="danger"
              disabled={!typedDelete || deleting}
              loading={deleting}
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={() => setConfirmOpen(true)}
            >
              {deleting ? 'Deleting...' : 'Delete Account'}
            </Button>
            <Link to="/profile">
              <Button variant="outline">Cancel</Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => void handleDelete()}
        title="Permanently delete account?"
        description="Your AgriAura account and all your plants, spaces, and reminders will be deleted permanently."
        confirmLabel="Yes, delete account"
        destructive
      />
    </div>
  );
}
