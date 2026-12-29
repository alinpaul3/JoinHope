import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useAuth } from '../../hooks/useAuth';

export function ForgotPasswordPage() {
  const { resetPassword, isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSent(false);

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send password reset email.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-md flex-col justify-center px-4 py-12">
      <div className="card-padded">
        <h1 className="text-2xl font-bold text-slate-900">Reset your password</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Enter the email linked to your JoinHope account and we&apos;ll send a reset
          link via Firebase Authentication.
        </p>

        {!isConfigured && (
          <Alert variant="warning" title="Firebase setup required" className="mt-4">
            Add your Firebase configuration to <code>frontend/.env</code> to enable
            password reset emails.
          </Alert>
        )}

        {error && (
          <Alert variant="error" className="mt-4">
            {error}
          </Alert>
        )}

        {sent && (
          <Alert variant="success" title="Reset email sent" className="mt-4">
            If an account matches <strong>{email}</strong>, a password reset link has
            been sent. Please check your inbox and spam folder.
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />

          <Button
            type="submit"
            className="w-full"
            isLoading={submitting}
            disabled={!isConfigured}
          >
            Send Reset Link
          </Button>
        </form>

        <Link
          to="/login"
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-hope-700 hover:text-hope-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
