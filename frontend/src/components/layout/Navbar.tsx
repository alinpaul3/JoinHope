import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Award, Bell, HelpCircle, LogOut, Menu, User, X } from 'lucide-react';
import logoUrl from '../../assets/logo.svg';
import { useAuth } from '../../hooks/useAuth';
import { fetchMyNotifications } from '../../services/notification.service';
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
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const volunteerLinks: NavItem[] = [
    { to: '/volunteer/dashboard', label: 'Dashboard' },
    { to: '/volunteer/recommendations', label: 'Recommended' },
    { to: '/volunteer/opportunities', label: 'Opportunities' },
    { to: '/volunteer/applications', label: 'Applications' },
    { to: '/volunteer/projects', label: 'My Projects' },
    { to: '/volunteer/contributions', label: 'Contributions' },
  ];

  // Refresh unread badge count on route changes for signed-in volunteers
  useEffect(() => {
    if (!user || variant !== 'volunteer') {
      setUnreadCount(0);
      return;
    }

    let active = true;
    fetchMyNotifications(true)
      .then((res) => {
        if (active) setUnreadCount(res.unreadCount);
      })
      .catch(() => {
        // Non-blocking badge fetch
      });

    return () => {
      active = false;
    };
  }, [user, variant, location.pathname]);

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
    `whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-hope-50 text-hope-800'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  const iconLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
      isActive
        ? 'bg-hope-50 text-hope-800'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to={
            user
              ? user.role === 'ADMIN'
                ? '/admin/dashboard'
                : '/volunteer/dashboard'
              : '/'
          }
          className="flex shrink-0 items-center gap-2.5"
        >
          <img src={logoUrl} alt="JoinHope" className="h-9 w-9 shrink-0" />
          <div className="whitespace-nowrap leading-tight">
            <span className="block font-display text-base font-bold text-slate-900">
              JoinHope
            </span>
            <span className="block text-[11px] font-medium text-hope-700">
              Hope Foundation UK
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Main navigation"
        >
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
              <Link to="/register" className="ml-1 shrink-0">
                <Button size="sm" className="whitespace-nowrap">
                  Become a Volunteer
                </Button>
              </Link>
            </>
          )}

          {user && (
            <div className="ml-2 flex shrink-0 items-center gap-1.5 border-l border-slate-200 pl-3">
              {variant === 'public' && (
                <Link
                  to={
                    user.role === 'ADMIN'
                      ? '/admin/dashboard'
                      : '/volunteer/dashboard'
                  }
                >
                  <Button size="sm" variant="outline" className="whitespace-nowrap">
                    Go to Dashboard
                  </Button>
                </Link>
              )}

              {variant === 'volunteer' && (
                <>
                  <NavLink
                    to="/volunteer/faqs"
                    className={iconLinkClass}
                    aria-label="FAQs & Help"
                    title="FAQs & Help"
                  >
                    <HelpCircle className="h-[18px] w-[18px]" aria-hidden="true" />
                  </NavLink>

                  <NavLink
                    to="/volunteer/certificates"
                    className={iconLinkClass}
                    aria-label="My Certificates"
                    title="My Certificates"
                  >
                    <Award className="h-[18px] w-[18px]" aria-hidden="true" />
                  </NavLink>

                  <NavLink
                    to="/volunteer/notifications"
                    className={iconLinkClass}
                    aria-label={
                      unreadCount > 0
                        ? `Notifications (${unreadCount} unread)`
                        : 'Notifications'
                    }
                    title="Notifications"
                  >
                    <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
                    {unreadCount > 0 && (
                      <span className="absolute right-1.5 top-1.5 flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-600 ring-2 ring-white" />
                      </span>
                    )}
                  </NavLink>

                  <NavLink
                    to="/volunteer/profile"
                    className={iconLinkClass}
                    aria-label="My Profile"
                    title="My Profile"
                  >
                    <User className="h-[18px] w-[18px]" aria-hidden="true" />
                  </NavLink>
                </>
              )}

              <Badge tone={user.role === 'ADMIN' ? 'amber' : 'teal'}>
                {user.role === 'ADMIN' ? 'Admin' : 'Volunteer'}
              </Badge>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
              >
                <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            </div>
          )}
        </nav>

        {/* Tablet/Mobile right controls */}
        <div className="flex items-center gap-1 lg:hidden">
          {variant === 'volunteer' && user && (
            <>
              <NavLink
                to="/volunteer/notifications"
                className={iconLinkClass}
                aria-label={
                  unreadCount > 0
                    ? `Notifications (${unreadCount} unread)`
                    : 'Notifications'
                }
                title="Notifications"
              >
                <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-rose-600 ring-2 ring-white" />
                )}
              </NavLink>
              <NavLink
                to="/volunteer/profile"
                className={iconLinkClass}
                aria-label="My Profile"
                title="My Profile"
              >
                <User className="h-[18px] w-[18px]" aria-hidden="true" />
              </NavLink>
            </>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100"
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
      </div>

      {/* Mobile / Tablet navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {variant === 'volunteer' && (
              <>
                {volunteerLinks.map((item) => (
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
                <NavLink
                  to="/volunteer/feedback"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  Project Feedback
                </NavLink>
                <NavLink
                  to="/volunteer/certificates"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  My Certificates
                </NavLink>
                <NavLink
                  to="/volunteer/faqs"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  FAQs
                </NavLink>
                <NavLink
                  to="/volunteer/notifications"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  Notifications{unreadCount > 0 ? ` (${unreadCount})` : ''}
                </NavLink>
                <NavLink
                  to="/volunteer/profile"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  My Profile
                </NavLink>
              </>
            )}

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
