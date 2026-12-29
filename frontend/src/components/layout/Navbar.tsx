import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import logoUrl from '../../assets/logo.svg';
import { useAuth } from '../../hooks/useAuth';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

interface NavItem {
  to: string;
  label: string;
}

export function Navbar({
  variant = 'public',
}: {
  variant?: 'public' | 'volunteer';
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const volunteerLinks: NavItem[] = [
    { to: '/volunteer/dashboard', label: 'Dashboard' },
    { to: '/volunteer/recommendations', label: 'Recommended' },
    { to: '/volunteer/opportunities', label: 'Opportunities' },
    { to: '/volunteer/applications', label: 'My Applications' },
    { to: '/volunteer/profile', label: 'My Profile' },
  ];

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login');
    } finally {
      setLoggingOut(false);
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-hope-50 text-hope-800'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to={
            user
              ? user.role === 'ADMIN'
                ? '/admin/dashboard'
                : '/volunteer/dashboard'
              : '/'
          }
          className="flex items-center gap-2.5"
        >
          <img src={logoUrl} alt="JoinHope" className="h-9 w-9" />
          <div className="leading-tight">
            <span className="block font-display text-base font-bold text-slate-900">
              JoinHope
            </span>
            <span className="block text-[11px] font-medium text-hope-700">
              Hope Foundation UK
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-2 md:flex" aria-label="Main navigation">
          {variant === 'volunteer' &&
            volunteerLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/volunteer/dashboard'}
                className={navLinkClass}
              >
                {item.label}
              </NavLink>
            ))}

          {variant === 'public' && !user && (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Sign in
              </NavLink>
              <Link to="/register">
                <Button size="sm">Become a Volunteer</Button>
              </Link>
            </>
          )}

          {user && (
            <div className="ml-3 flex items-center gap-3 border-l border-slate-200 pl-4">
              {variant === 'public' && (
                <Link
                  to={
                    user.role === 'ADMIN'
                      ? '/admin/dashboard'
                      : '/volunteer/dashboard'
                  }
                >
                  <Button size="sm" variant="outline">
                    Go to Dashboard
                  </Button>
                </Link>
              )}
              <Badge tone={user.role === 'ADMIN' ? 'amber' : 'teal'}>
                {user.role === 'ADMIN' ? 'Administrator' : 'Volunteer'}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                isLoading={loggingOut}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </Button>
            </div>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            {variant === 'volunteer' &&
              volunteerLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/volunteer/dashboard'}
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </NavLink>
              ))}

            {variant === 'public' && !user && (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  onClick={() => setMobileOpen(false)}
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="mt-1"
                >
                  <Button className="w-full" size="sm">
                    Become a Volunteer
                  </Button>
                </Link>
              </>
            )}

            {user && (
              <div className="mt-2 border-t border-slate-200 pt-3">
                <p className="mb-2 truncate px-3 text-xs text-slate-500">
                  Signed in as {user.email}
                </p>
                {variant === 'public' && (
                  <Link
                    to={
                      user.role === 'ADMIN'
                        ? '/admin/dashboard'
                        : '/volunteer/dashboard'
                    }
                    onClick={() => setMobileOpen(false)}
                    className="mb-2 block"
                  >
                    <Button className="w-full" size="sm" variant="outline">
                      Go to Dashboard
                    </Button>
                  </Link>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                  onClick={handleLogout}
                  isLoading={loggingOut}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
