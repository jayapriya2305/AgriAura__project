import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Lock, Mail } from 'lucide-react';
import { Button, Input } from '../../components/ui';
import { authService, getApiErrorMessage } from '../../services';
import { isValidEmail } from '../../utils/validation';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError('');

    const trimmedEmail = email.trim();
    if (!isValidEmail(trimmedEmail)) {
      setFormError('Please provide the verified email address.');
      return;
    }
    if (!newPassword || !confirmPassword) {
      setFormError('Please fill both password fields.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await authService.resetPassword({
        email: trimmedEmail,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });

      if (response.status === 'success') {
        navigate('/password-updated', { replace: true });
        return;
      }

      if (response.status === 'password_mismatch') {
        setFormError('Passwords do not match.');
      } else if (response.status === 'otp_not_verified') {
        setFormError('OTP verification is missing or expired. Please request and verify a new OTP.');
      } else {
        setFormError(response.message || 'Unable to update password. Please try again.');
      }
    } catch (error) {
      setFormError(getApiErrorMessage(error, 'Unable to reach password reset service.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-aura-heading">New Credentials</h2>
        <p className="text-sm text-aura-muted">
          Your identity has been verified. Set a new password for your account.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#f2b8b5] bg-aura-danger-bg px-4 py-3 text-sm text-aura-danger"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Email"
          type="email"
          name="email"
          autoComplete="username"
          leftIcon={<Mail className="h-4 w-4" />}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (formError) setFormError('');
          }}
          required
        />

        <Input
          label="New Password"
          type="password"
          name="new_password"
          autoComplete="new-password"
          leftIcon={<Lock className="h-4 w-4" />}
          value={newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value);
            if (formError) setFormError('');
          }}
          required
        />

        <Input
          label="Confirm Password"
          type="password"
          name="confirm_password"
          autoComplete="new-password"
          leftIcon={<Lock className="h-4 w-4" />}
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (formError) setFormError('');
          }}
          required
        />

        <Button type="submit" variant="warning" fullWidth size="lg" loading={submitting}>
          {submitting ? 'Updating...' : 'Update Password'}
        </Button>
      </form>

      <p className="text-center text-sm">
        <Link to="/forgot-password" className="text-aura-deep hover:underline">
          Restart password recovery
        </Link>
      </p>
    </div>
  );
}
