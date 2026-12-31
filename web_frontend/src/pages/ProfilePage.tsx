import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, LogOut, Mail, Phone, Save, Trash2, User } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Skeleton,
} from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { authService, getApiErrorMessage } from '../services';

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();
  const { notify } = useToast();

  const userId = Number(user?.id);

  const [name, setName] = useState(user?.name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadProfile = useCallback(async () => {
    if (!Number.isFinite(userId) || userId <= 0) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await authService.getProfile(userId);
      if (response.status === 'success' && response.user) {
        setName(response.user.name);
        setUsername(response.user.username);
        setEmail(response.user.email);
        setPhone(response.user.phone);
        updateUser(response.user);
      } else {
        setError(response.message || 'Unable to load profile details.');
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load profile from backend.'));
    } finally {
      setLoading(false);
    }
  }, [userId, updateUser]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  if (!user) return null;

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName || !trimmedPhone) {
      setError('Name and phone number are required.');
      return;
    }
    if (trimmedPhone.length > 15) {
      setError('Phone number must be 15 characters or fewer.');
      return;
    }

    setSaving(true);
    try {
      const response = await authService.updateProfile({
        user_id: userId,
        name: trimmedName,
        phone: trimmedPhone,
      });

      if (response.status === 'success' && response.user) {
        setName(response.user.name);
        setPhone(response.user.phone);
        updateUser(response.user);
        notify({
          title: 'Profile updated',
          description: 'Your changes have been saved to MySQL.',
          variant: 'success',
        });
      } else {
        setError(response.message || 'Could not update profile.');
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    notify({ title: 'Signed out', description: 'You have logged out of AgriAura.', variant: 'info' });
    navigate('/login', { replace: true });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Profile Details"
        description="View and update your AgriAura account synced with the PHP/MySQL backend."
        actions={<Badge variant="success">Live Sync</Badge>}
      />

      <Card>
        <CardHeader>
          <CardTitle>{name || username || 'AgriAura User'}</CardTitle>
          <CardDescription>User ID: {String(user.id)}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-[#f2b8b5] bg-aura-danger-bg px-4 py-3 text-sm text-aura-danger"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-11 w-full rounded-xl" />
              <Skeleton className="h-11 w-full rounded-xl" />
              <Skeleton className="h-11 w-full rounded-xl" />
              <Skeleton className="h-11 w-40 rounded-xl" />
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <Input
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                leftIcon={<User className="h-4 w-4" />}
                required
              />

              <Input
                label="Username"
                value={username}
                readOnly
                disabled
                leftIcon={<User className="h-4 w-4" />}
              />

              <Input
                label="Email (read-only)"
                value={email}
                readOnly
                disabled
                leftIcon={<Mail className="h-4 w-4" />}
              />

              <Input
                label="Phone Number"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                leftIcon={<Phone className="h-4 w-4" />}
                maxLength={15}
                required
              />

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Button type="submit" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button type="button" variant="outline" onClick={() => void loadProfile()}>
                  Refresh
                </Button>
              </div>
            </form>
          )}

          <div className="pt-4 flex flex-wrap gap-3 border-t border-aura-border">
            <Button variant="outline" leftIcon={<LogOut className="h-4 w-4" />} onClick={handleLogout}>
              Log out
            </Button>
            <Link to="/settings/delete-account">
              <Button
                variant="ghost"
                leftIcon={<Trash2 className="h-4 w-4" />}
                className="text-aura-danger hover:bg-aura-danger-bg"
              >
                Delete Account
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
