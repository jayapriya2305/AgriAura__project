import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { Button, Input } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { getApiErrorMessage } from '../../services/apiClient';
import { isValidEmail, isValidPhone } from '../../utils/validation';

interface RegisterFields {
  name: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  confirm_password: string;
}

type FieldErrors = Partial<Record<keyof RegisterFields, string>>;

export function RegisterPage() {
  const { register } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [values, setValues] = useState<RegisterFields>({
    name: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validateField = (
    field: keyof RegisterFields,
    val: string,
    allValues: RegisterFields = values
  ): string | undefined => {
    switch (field) {
      case 'name':
        return val.trim() ? undefined : 'Full name is required.';
      case 'username':
        return val.trim() ? undefined : 'Username is required.';
      case 'email':
        if (!val.trim()) return 'Email is required.';
        return isValidEmail(val) ? undefined : 'Enter a valid email address.';
      case 'phone':
        if (!val.trim()) return 'Phone number is required.';
        return isValidPhone(val) ? undefined : 'Enter a valid phone number.';
      case 'password':
        return val ? undefined : 'Password is required.';
      case 'confirm_password':
        if (!val) return 'Please confirm your password.';
        return val === allValues.password ? undefined : 'Passwords do not match.';
    }
  };

  const updateField = (field: keyof RegisterFields, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) setFormError('');
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError('');

    const keys: Array<keyof RegisterFields> = [
      'name',
      'username',
      'email',
      'phone',
      'password',
      'confirm_password',
    ];
    const nextErrors: FieldErrors = {};
    let firstInvalid: keyof RegisterFields | undefined;

    for (const key of keys) {
      const err = validateField(key, values[key], values);
      if (err) {
        nextErrors[key] = err;
        if (!firstInvalid) firstInvalid = key;
      }
    }

    setErrors(nextErrors);
    if (firstInvalid) {
      document.getElementById(`reg-${firstInvalid}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const response = await register(values);

      if (response.status === 'success') {
        notify({
          title: 'Account created',
          description: 'You can now sign in with your new AgriAura account.',
          variant: 'success',
        });
        navigate('/login', { replace: true });
        return;
      }

      if (response.status === 'email_exists') {
        setErrors({ email: 'An account with this email already exists.' });
        document.getElementById('reg-email')?.focus();
        return;
      }

      if (response.status === 'password_mismatch') {
        setErrors({ confirm_password: 'Passwords do not match.' });
        document.getElementById('reg-confirm_password')?.focus();
        return;
      }

      setFormError(response.message || 'Registration failed. Please check your details and try again.');
    } catch (error) {
      setFormError(getApiErrorMessage(error, 'Unable to reach registration service.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-aura-heading">Create Account</h2>
        <p className="text-sm text-aura-muted">Register to join AgriAura.</p>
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            id="reg-name"
            label="Full Name"
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={(e) => updateField('name', e.target.value)}
            onBlur={() => setErrors((prev) => ({ ...prev, name: validateField('name', values.name) }))}
            error={errors.name}
            required
          />
          <Input
            id="reg-username"
            label="Username"
            name="username"
            autoComplete="username"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            value={values.username}
            onChange={(e) => updateField('username', e.target.value)}
            onBlur={() =>
              setErrors((prev) => ({ ...prev, username: validateField('username', values.username) }))
            }
            error={errors.username}
            required
          />
        </div>
        <Input
          id="reg-email"
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          value={values.email}
          onChange={(e) => updateField('email', e.target.value)}
          onBlur={() =>
            setErrors((prev) => ({ ...prev, email: validateField('email', values.email) }))
          }
          error={errors.email}
          required
        />
        <Input
          id="reg-phone"
          label="Phone Number"
          type="tel"
          name="phone"
          autoComplete="tel"
          value={values.phone}
          onChange={(e) => updateField('phone', e.target.value)}
          onBlur={() =>
            setErrors((prev) => ({ ...prev, phone: validateField('phone', values.phone) }))
          }
          error={errors.phone}
          required
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            id="reg-password"
            label="Password"
            type="password"
            name="password"
            autoComplete="new-password"
            value={values.password}
            onChange={(e) => updateField('password', e.target.value)}
            onBlur={() =>
              setErrors((prev) => ({ ...prev, password: validateField('password', values.password) }))
            }
            error={errors.password}
            required
          />
          <Input
            id="reg-confirm_password"
            label="Confirm Password"
            type="password"
            name="confirm_password"
            autoComplete="new-password"
            value={values.confirm_password}
            onChange={(e) => updateField('confirm_password', e.target.value)}
            onBlur={() =>
              setErrors((prev) => ({
                ...prev,
                confirm_password: validateField('confirm_password', values.confirm_password),
              }))
            }
            error={errors.confirm_password}
            required
          />
        </div>

        <Button type="submit" fullWidth size="lg" loading={submitting}>
          {submitting ? 'Creating account...' : 'Register'}
        </Button>
      </form>

      <p className="text-center text-sm text-aura-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-aura-deep hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
