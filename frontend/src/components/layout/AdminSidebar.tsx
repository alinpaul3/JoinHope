import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  Bell,
  ClipboardList,
  FolderKanban,
  GitCompare,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  MessageSquareHeart,
  PlusCircle,
  Users,
  UsersRound,
  X,
} from 'lucide-react';
import logoUrl from '../../assets/logo.svg';
import { useAuth } from '../../hooks/useAuth';

interface AdminSidebarProps {
  open: boolean;
  onClose: () => void;
}

const navItems = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/projects/new', label: 'Create Project', icon: PlusCircle },
  { to: '/admin/applications', label: 'Applications', icon: ClipboardList },
  { to: '/admin/matching', label: 'Matching', icon: GitCompare },
  { to: '/admin/teams', label: 'Teams & Allocation', icon: UsersRound },
  { to: '/admin/contributions', label: 'Contributions', icon: Award },
  { to: '/admin/feedback', label: 'Feedback', icon: MessageSquareHeart },
  { to: '/admin/certificates', label: 'Certificates', icon: Award },
  { to: '/admin/faqs', label: 'FAQ Knowledge Base', icon: HelpCircle },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
  { to: '/admin/volunteers', label: 'Volunteers', icon: Users },
];

export function AdminSidebar({ open, onClose }: AdminSidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login');
    } finally {
      setLoggingOut(false);
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-hope-950 text-slate-100">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link to="/admin/dashboard" className="flex items-center gap-2.5" onClick={onClose}>
          <img src={logoUrl} alt="JoinHope" className="h-9 w-9" />
          <div className="leading-tight">
            <span className="block font-display text-base font-bold text-white">
              JoinHope
            </span>
            <span className="block text-[11px] font-medium text-hope-300">
              Admin Console
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Administrator navigation">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/admin/projects'}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-hope-700 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 rounded-xl bg-white/5 px-3 py-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-hope-300">
            Administrator
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-200">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-60"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {loggingOut ? 'Signing out...' : 'Sign out'}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile overlay drawer */}
      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
