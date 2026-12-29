import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logoUrl from '../../assets/logo.svg';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useAuth } from '../../hooks/useAuth';

export function LoginPage() {
  const { login, isConfigured, authError, clearAuthError } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    clearAuthError();

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(email, password);
      if (user.role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/volunteer/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = error ?? authError;

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-md flex-col justify-center px-4 py-12">
      <div className="card-padded">
        <div className="mb-6 flex flex-col items-center text-center">
          <img src={logoUrl} alt="JoinHope" className="h-12 w-12" />
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Sign in to JoinHope</h1>
          <p className="mt-1 text-sm text-slate-600">
            Access your volunteer or administrator account.
          </p>
        </div>

        {!isConfigured && (
          <Alert variant="warning" title="Firebase setup required" className="mb-4">
            Add your Firebase web configuration to <code>frontend/.env</code> before
            signing in. See <code>README.md</code> for setup steps.
          </Alert>
        )}

        {displayError && (
          <Alert variant="error" className="mb-4">
            {displayError}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />

          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
          />

          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-sm font-medium text-hope-700 hover:text-hope-800"
            >
              Forgot your password?
            </Link>
          </div>

          <Button
            type="submit"
            className="w-full"
            size="lg"
            isLoading={submitting}
            disabled={!isConfigured}
          >
            Sign in
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          New to Hope Foundation?{' '}
          <Link
            to="/register"
            className="font-semibold text-hope-700 hover:text-hope-800"
          >
            Create a volunteer account
          </Link>
        </p>
      </div>
    </div>
  );
}
