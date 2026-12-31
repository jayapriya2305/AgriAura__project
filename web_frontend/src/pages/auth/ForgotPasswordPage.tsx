import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Lock, Mail } from 'lucide-react';
import { Button, Input } from '../../components/ui';
import { useToast } from '../../hooks/useToast';
import { authService, getApiErrorMessage } from '../../services';
import { isValidEmail } from '../../utils/validation';

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { notify } = useToast();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError('');

    const trimmed = email.trim();
    if (!trimmed) {
      setEmailError('Please enter your email address.');
      document.getElementById('forgot-email')?.focus();
      return;
    }
    if (!isValidEmail(trimmed)) {
      setEmailError('Please enter a valid email address.');
      document.getElementById('forgot-email')?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const response = await authService.sendOtp({ email: trimmed });

      if (response.status === 'success') {
        notify({
          title: 'OTP sent',
          description: 'Check your email inbox for the 6-digit verification code.',
          variant: 'success',
        });
        navigate(`/verify-otp?email=${encodeURIComponent(trimmed)}`);
        return;
      }

      if (response.status === 'not_found') {
        setFormError('No account is registered with that email address.');
      } else if (response.status === 'invalid_email') {
        setEmailError('Please enter a valid email address.');
      } else if (response.status === 'mail_failed') {
        setFormError('Unable to send OTP email right now. Please try again later.');
      } else {
        setFormError('Something went wrong. Please try again.');
      }
    } catch (error) {
      setFormError(getApiErrorMessage(error, 'Unable to reach OTP service.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-aura-mint-100 text-aura-deep">
        <Lock className="h-6 w-6" aria-hidden="true" />
      </div>

      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-aura-heading">Forgot Password</h2>
        <p className="text-sm text-aura-muted">
          Enter your registered email address to receive a 6-digit password reset OTP.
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
          id="forgot-email"
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          leftIcon={<Mail className="h-4 w-4" />}
          placeholder="Enter your registered email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (emailError) setEmailError(undefined);
            if (formError) setFormError('');
          }}
          error={emailError}
          required
        />

        <Button type="submit" variant="warning" fullWidth size="lg" loading={submitting}>
          {submitting ? 'Sending OTP...' : 'Send OTP'}
        </Button>
      </form>

      <p className="text-center text-sm">
        <Link to="/login" className="font-medium text-aura-deep hover:underline">
          Back to Login
        </Link>
      </p>
    </div>
  );
}
