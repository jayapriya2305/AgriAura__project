import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Lock, Mail } from 'lucide-react';
import { Button, Input } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { getApiErrorMessage } from '../../services/apiClient';
import { isValidEmail } from '../../utils/validation';

interface FieldErrors {
  email?: string;
  password?: string;
}

export function LoginPage() {
  const { login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: string } | null)?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validateField = (field: keyof FieldErrors, value: string): string | undefined => {
    if (field === 'email') {
      if (!value.trim()) return 'Please enter your email address.';
      if (!isValidEmail(value)) return 'Please enter a valid email address.';
    }
    if (field === 'password') {
      if (!value) return 'Please enter your password.';
    }
    return undefined;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError('');

    const nextErrors: FieldErrors = {
      email: validateField('email', email),
      password: validateField('password', password),
    };
    setFieldErrors(nextErrors);

    if (nextErrors.email || nextErrors.password) {
      const targetId = nextErrors.email ? 'login-email' : 'login-password';
      document.getElementById(targetId)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const response = await login({ email, password });

      if (response.status === 'success') {
        notify({
          title: `Welcome back, ${response.user.name || response.user.username}`,
          variant: 'success',
        });
        navigate(fromPath, { replace: true });
        return;
      }

      if (response.status === 'invalid') {
        setFormError('Invalid email or password.');
        return;
      }

      setFormError(response.message || 'Login failed. Please try again.');
    } catch (error) {
      setFormError(getApiErrorMessage(error, 'Unable to reach login service.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-aura-heading">Welcome Back</h2>
        <p className="text-sm text-aura-muted">
          Sign in using your existing AgriAura account.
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
          id="login-email"
          label="Email"
          type="email"
          name="email"
          autoComplete="username"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="next"
          placeholder="Enter your registered email"
          leftIcon={<Mail className="h-4 w-4" />}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
            if (formError) setFormError('');
          }}
          onBlur={() =>
            setFieldErrors((prev) => ({ ...prev, email: validateField('email', email) }))
          }
          error={fieldErrors.email}
          required
        />

        <Input
          id="login-password"
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          enterKeyHint="done"
          placeholder="Enter your password"
          leftIcon={<Lock className="h-4 w-4" />}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
            if (formError) setFormError('');
          }}
          onBlur={() =>
            setFieldErrors((prev) => ({ ...prev, password: validateField('password', password) }))
          }
          error={fieldErrors.password}
          required
        />

        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-sm font-medium text-aura-deep hover:underline">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" variant="forest" fullWidth size="lg" loading={submitting}>
          {submitting ? 'Signing in...' : 'Log in'}
        </Button>
      </form>

      <p className="text-center text-sm text-aura-muted">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-semibold text-aura-deep hover:underline">
          Create Account
        </Link>
      </p>
    </div>
  );
}
