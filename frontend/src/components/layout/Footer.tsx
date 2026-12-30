import { Link } from 'react-router-dom';
import { HeartHandshake, ShieldCheck } from 'lucide-react';
import logoUrl from '../../assets/logo.svg';
import { useAuth } from '../../hooks/useAuth';

export function Footer() {
  const { user } = useAuth();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-hope-900 bg-hope-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link
              to={
                user
                  ? user.role === 'ADMIN'
                    ? '/admin/dashboard'
                    : '/volunteer/dashboard'
                  : '/'
              }
              className="inline-flex items-center gap-2.5"
            >
              <img src={logoUrl} alt="JoinHope" className="h-9 w-9 shrink-0" />
              <div className="leading-tight">
                <span className="block font-display text-base font-bold text-white">
                  JoinHope
                </span>
                <span className="block text-[11px] font-medium text-hope-300">
                  Hope Foundation (UK)
                </span>
              </div>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-slate-400">
              An AI-assisted volunteer engagement and project management platform
              connecting compassionate people with meaningful community impact
              across the United Kingdom.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-hope-200 ring-1 ring-inset ring-white/10">
              <HeartHandshake className="h-3.5 w-3.5 text-warm-500" aria-hidden="true" />
              Supporting communities together
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="font-display text-sm font-semibold tracking-wide text-white">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {user?.role === 'VOLUNTEER' ? (
                <>
                  <li>
                    <Link
                      to="/volunteer/dashboard"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/volunteer/recommendations"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Recommended Matches
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/volunteer/opportunities"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Opportunities
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/volunteer/projects"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      My Projects
                    </Link>
                  </li>
                </>
              ) : user?.role === 'ADMIN' ? (
                <>
                  <li>
                    <Link
                      to="/admin/dashboard"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Admin Overview
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/admin/projects"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Manage Projects
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/admin/analytics"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Analytics &amp; Reports
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/admin/certificates"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Certificates
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link
                      to="/"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Home
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/register"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Become a Volunteer
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/login"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Sign in
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/forgot-password"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Reset Password
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Support & Resources */}
          <div>
            <h3 className="font-display text-sm font-semibold tracking-wide text-white">
              Resources
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {user?.role === 'VOLUNTEER' ? (
                <>
                  <li>
                    <Link
                      to="/volunteer/faqs"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      FAQs &amp; Help
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/volunteer/contributions"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      My Contributions
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/volunteer/feedback"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Project Feedback
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/volunteer/certificates"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      My Certificates
                    </Link>
                  </li>
                </>
              ) : user?.role === 'ADMIN' ? (
                <>
                  <li>
                    <Link
                      to="/admin/applications"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Applications
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/admin/teams"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Teams &amp; Allocation
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/admin/feedback"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Project Feedback
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/admin/faqs"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      FAQ Knowledge Base
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link
                      to="/verify-certificate"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Verify a Certificate
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/register"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Volunteer Onboarding
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/login"
                      className="text-slate-400 transition-colors hover:text-hope-300"
                    >
                      Volunteer &amp; Admin Portal
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Trust & Verification */}
          <div className="space-y-4">
            <h3 className="font-display text-sm font-semibold tracking-wide text-white">
              Trust &amp; Verification
            </h3>
            <p className="text-sm leading-relaxed text-slate-400">
              Every Hope Foundation certificate carries a unique verification ID
              confirming authentic participation and completion.
            </p>
            <Link
              to="/verify-certificate"
              className="inline-flex items-center gap-2 rounded-xl border border-hope-700/80 bg-hope-900/70 px-3.5 py-2 text-xs font-semibold text-hope-200 transition-colors hover:border-hope-500 hover:bg-hope-800 hover:text-white"
            >
              <ShieldCheck className="h-4 w-4 text-hope-300" aria-hidden="true" />
              Verify a Certificate
            </Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          className={`mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center ${
            user ? 'pb-12 sm:pb-0 sm:pr-40' : ''
          }`}
        >
          <p>
            &copy; {year} Hope Foundation (UK). All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>United Kingdom</span>
            <span className="text-white/20" aria-hidden="true">
              |
            </span>
            <span>Secured with Role-Based Access</span>
            <span className="text-white/20" aria-hidden="true">
              |
            </span>
            <Link
              to="/verify-certificate"
              className="transition-colors hover:text-hope-300"
            >
              Certificate Registry
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
