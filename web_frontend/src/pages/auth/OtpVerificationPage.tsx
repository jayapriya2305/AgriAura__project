import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, KeyRound, Mail } from 'lucide-react';
import { Button, Input } from '../../components/ui';
import { useToast } from '../../hooks/useToast';
import { authService, getApiErrorMessage } from '../../services';
import { isValidEmail, isValidOtp } from '../../utils/validation';

export function OtpVerificationPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { notify } = useToast();

  const initialEmail = searchParams.get('email') || '';
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [otpError, setOtpError] = useState<string | undefined>();
  const [formError, setFormError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError('');

    const trimmedEmail = email.trim();
    let invalidId: string | undefined;

    if (!isValidEmail(trimmedEmail)) {
      setEmailError('Please enter a valid registered email.');
      invalidId = 'otp-email';
    }
    if (!isValidOtp(otp)) {
      setOtpError('Please enter the 6-digit numeric OTP.');
      if (!invalidId) invalidId = 'otp-code';
    }

    if (invalidId) {
      document.getElementById(invalidId)?.focus();
      return;
    }

    setVerifying(true);
    try {
      const response = await authService.verifyOtp({ email: trimmedEmail, otp: otp.trim() });

      if (response.status === 'success') {
        notify({
          title: 'Email verified',
          description: 'You can now set your new password.',
          variant: 'success',
        });
        navigate(`/reset-password?email=${encodeURIComponent(trimmedEmail)}`, { replace: true });
        return;
      }

      if (response.status === 'invalid_otp') {
        setFormError('Invalid or expired OTP. Please check the code or request a new one.');
      } else {
        setFormError('Verification failed. Please try again.');
      }
    } catch (error) {
      setFormError(getApiErrorMessage(error, 'Unable to reach OTP verification service.'));
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    const trimmedEmail = email.trim();
    if (!isValidEmail(trimmedEmail)) {
      setEmailError('Enter a valid email address before resending.');
      return;
    }

    setResending(true);
    setFormError('');
    try {
      const response = await authService.sendOtp({ email: trimmedEmail });
      if (response.status === 'success') {
        notify({ title: 'New OTP sent', description: 'Check your email inbox.', variant: 'info' });
      } else if (response.status === 'mail_failed') {
        setFormError('Unable to resend OTP email right now.');
      } else {
        setFormError('Could not resend OTP. Check that the email is registered.');
      }
    } catch (error) {
      setFormError(getApiErrorMessage(error, 'Unable to resend OTP.'));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-aura-mint-100 text-aura-deep">
        <KeyRound className="h-6 w-6" aria-hidden="true" />
      </div>

      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-aura-heading">Verify Your Email</h2>
        <p className="text-sm text-aura-muted">
          Enter the 6-digit OTP sent to {email ? <strong className="text-aura-ink">{email}</strong> : 'your email'}.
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

      <form onSubmit={handleVerify} noValidate className="space-y-4">
        <Input
          id="otp-email"
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          leftIcon={<Mail className="h-4 w-4" />}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (emailError) setEmailError(undefined);
            if (formError) setFormError('');
          }}
          error={emailError}
          required
        />

        <Input
          id="otp-code"
          label="6-Digit OTP"
          type="text"
          name="otp"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="000000"
          value={otp}
          onChange={(e) => {
            const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 6);
            setOtp(digitsOnly);
            if (otpError) setOtpError(undefined);
            if (formError) setFormError('');
          }}
          error={otpError}
          helperText="Note: OTP validity is set to 10 minutes in the backend database (email text states 5 minutes)."
          required
        />

        <Button type="submit" variant="warning" fullWidth size="lg" loading={verifying}>
          {verifying ? 'Verifying...' : 'Verify OTP'}
        </Button>
      </form>

      <div className="flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={handleResend}
          disabled={resending}
          className="font-medium text-aura-deep hover:underline disabled:opacity-50 cursor-pointer"
        >
          {resending ? 'Resending...' : 'Resend OTP'}
        </button>
        <Link to="/forgot-password" className="text-aura-muted hover:text-aura-heading">
          Change email
        </Link>
      </div>
    </div>
  );
}
