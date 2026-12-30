import { Link } from 'react-router-dom';
import logoUrl from '../../assets/logo.svg';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <img src={logoUrl} alt="JoinHope" className="h-7 w-7" />
          <p className="text-sm text-slate-600">
            <span className="font-semibold text-slate-900">JoinHope</span> — Volunteer
            Engagement &amp; Project Management for Hope Foundation (UK)
          </p>
        </div>
        <div className="flex items-center gap-5 text-sm text-slate-500">
          <Link to="/verify-certificate" className="hover:text-hope-700">
            Verify Certificate
          </Link>
          <Link to="/login" className="hover:text-hope-700">
            Sign in
          </Link>
          <Link to="/register" className="hover:text-hope-700">
            Register
          </Link>
        </div>
      </div>
    </footer>
  );
}
