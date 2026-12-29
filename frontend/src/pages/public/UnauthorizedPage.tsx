import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../hooks/useAuth';

export function UnauthorizedPage() {
  const { user } = useAuth();
  const destination =
    user?.role === 'ADMIN'
      ? '/admin/dashboard'
      : user?.role === 'VOLUNTEER'
        ? '/volunteer/dashboard'
        : '/';

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <ShieldAlert className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="mt-5 text-2xl font-bold text-slate-900">Access Restricted</h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        You do not have permission to view this page. Administrator and volunteer
        routes are protected by role-based access control on both the interface and
        the backend API.
      </p>
      <Link to={destination} className="mt-6">
        <Button>Return to my dashboard</Button>
      </Link>
    </div>
  );
}
